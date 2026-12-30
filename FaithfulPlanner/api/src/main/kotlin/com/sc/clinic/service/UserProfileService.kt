package com.sc.clinic.service

import com.sc.clinic.dto.PasswordUpdateDto
import com.sc.clinic.dto.UserProfileActiveFilter
import com.sc.clinic.dto.UserProfileDto
import com.sc.clinic.entity.Company
import com.sc.clinic.entity.EmployeeGroup
import com.sc.clinic.entity.EmployeeType
import com.sc.clinic.entity.UserProfile
import com.sc.clinic.exception.ScBadRequestException
import com.sc.clinic.exception.ScException
import com.sc.clinic.exception.ScGlobalExceptionHandler
import com.sc.clinic.repository.UserProfileRepository
import com.sc.clinic.service.model.AuthRole
import com.sc.clinic.service.security.PasswordValidator
import com.sc.clinic.service.security.PermissionValidator
import com.sc.clinic.service.security.RefreshTokenCleanupService
import jakarta.transaction.Transactional
import org.slf4j.LoggerFactory
import org.springframework.security.crypto.password.PasswordEncoder
import org.springframework.stereotype.Service

/**
 * Refactor this class. I think create a userprofile info class and update userprofile
 *
 * Or
 *
 * Pull out only the Registration service.
 */

@Service
class UserProfileService(
    private val userProfileRepository: UserProfileRepository,
    private val userRoleService: UserRoleService,
    private val passwordEncoder: PasswordEncoder,
    private val employeeTypeService: EmployeeTypeService,
    private val employeeGroupService: EmployeeGroupService,
    private val companyService: CompanyService,
    private val scheduleService: ScheduleService,
    private val passwordValidator: PasswordValidator,
    private val refreshTokenCleanupService: RefreshTokenCleanupService,
    private val permissionValidator: PermissionValidator,
) {
    companion object {
        private val logger = LoggerFactory.getLogger(ScGlobalExceptionHandler::class.java)
    }

    fun getAllActive(companyId: Long): List<UserProfileDto> = userProfileRepository
        .findByCompanyId(companyId)
        .map {
            it.userPassword = null
            it
        }

    fun saveRegistrationAdmin(company: Company, user: UserProfileDto): UserProfileDto {
        validate(user)
        val userProfileEntity = getOrCreateUserProfileEntity(company, null, user)
        userRoleService.addRole(userProfileEntity, AuthRole.BASIC_USER)
        userRoleService.addRole(userProfileEntity, AuthRole.ADMIN)
        userProfileEntity.employeeTypes = employeeTypeService.employeeTypesByDto(user.employeeTypes)
        val savedUser = saveUser(userProfileEntity)
        return UserProfileDto(savedUser)
    }

    @Transactional
    fun saveUserEmployee(
        companyId: Long,
        userProfileDto: UserProfileDto,
        selfUserProfileId: Long?,
        selfRoleStrings: List<String>,
        makeAdmin: Boolean
    ): UserProfileDto {
        validate(userProfileDto)
        val company: Company = companyService.findById(companyId)
        val group: EmployeeGroup? = userProfileDto.employeeGroupId?.let { employeeGroupService.getGroup(it) }
        val userProfileEntity = getOrCreateUserProfileEntity(company, group, userProfileDto)
        userRoleService.addRole(userProfileEntity, AuthRole.BASIC_USER)

        // Only ADMIN can modify employee types. And add make other admins
        val adminUser = permissionValidator.hasRoles(selfRoleStrings, listOf(AuthRole.ADMIN.toString()))
        if (userProfileEntity.active != userProfileDto.active &&
            (!adminUser || (userProfileDto.id != null && userProfileDto.id == selfUserProfileId))
        ) {
            throw ScException("Only administrators can change another user's active status.")
        }
        if (adminUser) {
            userProfileEntity.active = userProfileDto.active
            val newEmployeeTypes = employeeTypeService.employeeTypesByDto(userProfileDto.employeeTypes)
            replaceEmployeeTypes(userProfileEntity, newEmployeeTypes)
            // Make ADMIN only for other user not for self
            if (userProfileDto.id != selfUserProfileId) {
                if (makeAdmin) {
                    userRoleService.addRole(userProfileEntity, AuthRole.ADMIN)
                } else {
                    userRoleService.removeRole(userProfileEntity, AuthRole.ADMIN)
                }
            }
        }

        val savedUser = saveUser(userProfileEntity)
        val savedUserProfileDto = UserProfileDto(savedUser)
        savedUserProfileDto.roles = userProfileEntity.userRoles?.map { it.roleName } ?: emptyList()
        savedUserProfileDto.userPassword = null
        return savedUserProfileDto
    }

    /**
     * Spots of removed employee types are cleared first, or the schedule FK blocks the delete.
     * The set is changed in place: replacing it would make Hibernate delete every M2M row, including kept ones.
     */
    private fun replaceEmployeeTypes(userProfile: UserProfile, newEmployeeTypes: Collection<EmployeeType>) {
        val keepIds = newEmployeeTypes.mapNotNull { it.id }.toSet()
        val userProfileId = userProfile.id
        if (userProfileId != null) {
            userProfile.employeeTypes
                .mapNotNull { it.id }
                .filter { it !in keepIds }
                .forEach { scheduleService.unplaceUserEmployeeType(userProfileId, it) }
        }
        val current = userProfile.employeeTypes
        current.removeIf { it.id !in keepIds }
        newEmployeeTypes
            .filter { type -> current.none { it.id == type.id } }
            .forEach { current.add(it) }
    }

    private fun validate(userProfileDto: UserProfileDto) {
        if (userProfileDto.companyId == null) throw ScException("Can not save User Profile. Company ID is not set.")
        if (userProfileDto.id == null && isUserExists(userProfileDto.companyId!!, userProfileDto.email))
            throw ScBadRequestException("email", "${userProfileDto.email} already exists")
    }

    fun isUserExists(companyId: Long, email: String): Boolean =
        findByCompanyIdAndEmail(companyId, email) != null

    fun findByCompanyIdAndEmail(companyId: Long, email: String): UserProfile? =
        userProfileRepository.findByCompanyIdAndEmail(companyId, email).firstOrNull()

    fun getOrCreateUserProfileEntity(
        company: Company,
        group: EmployeeGroup?,
        userProfileDto: UserProfileDto
    ): UserProfile =
        updateEntityWithDto(userProfileDto, group)
            ?: UserProfile(
                null,
                userProfileDto.email,
                userProfileDto.userPassword?.let { passwordEncoder.encode(it) },
                userProfileDto.firstName,
                userProfileDto.lastName,
                userProfileDto.phoneNumber,
                company,
                group,
                mutableSetOf(),
                mutableSetOf(),
                userProfileDto.active
            )

    private fun updateEntityWithDto(userProfileDto: UserProfileDto, group: EmployeeGroup?): UserProfile? {
        return userProfileDto.id?.let { id ->
            userProfileRepository.findById(id)
                .map {
                    it.email = userProfileDto.email
                    it.firstName = userProfileDto.firstName
                    it.lastName = userProfileDto.lastName
                    it.phoneNumber = userProfileDto.phoneNumber
                    it.employeeGroup = group
                    it
                }
                .orElse(null)
        }
    }

    fun findRolesByCompanyAndEmail(companyId: Long, email: String) =
        userProfileRepository.findRolesByCompanyAndEmail(companyId, email)

    fun findUserProfiles(companyId: Long, groupId: Long, activeFilter: UserProfileActiveFilter): List<UserProfileDto> {
        val userProfiles = when (activeFilter) {
            UserProfileActiveFilter.ALL
                -> userProfileRepository.findAllByCompanyIdAndEmployeeGroupId(companyId, groupId)
            UserProfileActiveFilter.ACTIVE
                -> userProfileRepository.findActiveByCompanyIdAndEmployeeGroupId(companyId, groupId)
            else -> userProfileRepository.findInactiveByCompanyIdAndEmployeeGroupId(companyId, groupId)
        }

        return userProfiles
            .map { u ->
                val upDto = UserProfileDto(u)
                upDto.roles = u.userRoles?.map { it.roleName } ?: emptyList()
                upDto
            }
            .map { u ->
                u.userPassword = null
                u
            }
    }

    fun findGroupScheduledUsers(
        companyId: Long,
        groupId: Long,
        operationDayId: Long,
        scheduled: Boolean
    ): List<UserProfileDto> {
        return userProfileRepository.findGroupScheduledUsers(companyId, groupId, operationDayId, scheduled)
            .map { UserProfileDto(it) }
            .map { u ->
                u.userPassword = null
                u
            }
    }

    fun hasUserProfiles(companyId: Long, groupId: Long) =
        userProfileRepository.hasByCompanyIdAndEmployeeGroupId(companyId, groupId)

    @Transactional
    fun deleteUser(userProfileId: Long): Boolean {
        logger.debug("Deleting user. {}", userProfileId)
        val deleteCountSchedule = scheduleService.deleteUserAllSchedules(userProfileId)
        logger.info("Deleted schedules. UserProfileId={}, Deleted Count={}", userProfileId, deleteCountSchedule)
        val deleteCountTokens = refreshTokenCleanupService.purgeUserTokens(userProfileId)
        logger.info("Deleted refresh tokens. UserProfileId={}, Deleted Count={}", userProfileId, deleteCountTokens)

        getUser(userProfileId)
            ?.let { up ->
                up.employeeTypes = mutableSetOf()
                up.userRoles = mutableSetOf()
                saveUser(up)
                userProfileRepository.delete(up)
            }
        return true
    }

    fun getUserDto(userProfileId: Long): UserProfileDto? {
        val user = getUser(userProfileId)
        return if (user == null) null else {
            val userDto = UserProfileDto(user)
            userDto.userPassword = null
            userDto
        }
    }

    fun getUser(userProfileId: Long): UserProfile? = userProfileRepository.findById(userProfileId).orElse(null)

    fun passwordUpdate(passwordUpdateDto: PasswordUpdateDto): Boolean {
        passwordValidator.validatePassword(passwordUpdateDto.newPassword)
        val userProfile = userProfileRepository.findById(passwordUpdateDto.userProfileId)
            .orElseThrow { ScException("Can not update password. User not found.") }
        val currentPasswordMatches =
            passwordEncoder.matches(passwordUpdateDto.currentPassword, userProfile.userPassword)
        if (!currentPasswordMatches) {
            throw ScException("currentPassword", "Can not update password. Invalid current password.")
        }

        val encodedNewPassword = passwordEncoder.encode(passwordUpdateDto.newPassword)
        userProfile.userPassword = encodedNewPassword
        val savedUserProfile = saveUser(userProfile)
        return savedUserProfile.userPassword == encodedNewPassword
    }

    fun saveUser(userProfileEntity: UserProfile): UserProfile = userProfileRepository.save(userProfileEntity)

    @Transactional
    fun switchGroup(groupId: Long?, userProfileId: Long): UserProfileDto {
        val userProfile = getUser(userProfileId) ?: throw ScException("User not found")
        val group: EmployeeGroup? = groupId?.let { employeeGroupService.getGroup(groupId) }
        replaceEmployeeTypes(userProfile, emptySet())
        userProfile.employeeGroup = group
        val savedUserProfile = saveUser(userProfile)
        val savedUserProfileDto = UserProfileDto(savedUserProfile)
        savedUserProfileDto.userPassword = null
        return savedUserProfileDto
    }
}