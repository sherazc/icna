package com.sc.clinic.service

import com.sc.clinic.dto.EmployeeGroupTypesDto
import com.sc.clinic.dto.UserProfileDto
import com.sc.clinic.entity.Company
import com.sc.clinic.entity.EmployeeGroup
import com.sc.clinic.entity.EmployeeType
import com.sc.clinic.exception.ScException
import com.sc.clinic.repository.EmployeeGroupRepository
import org.springframework.stereotype.Service

@Service
class EmployeeGroupService(
    val employeeGroupRepository: EmployeeGroupRepository,
    val employeeTypeService: EmployeeTypeService,
    private val companyService: CompanyService
) {
    fun countGroups(companyId: Long) = employeeGroupRepository.countByCompanyId(companyId)

    fun getGroupsTypes(companyId: Long) =
        employeeGroupRepository.findByCompanyId(companyId)
            .map { group ->
                EmployeeGroupTypesDto(
                    group.id,
                    group.groupName,
                    group.enableEmailNotification,
                    group.emoji,
                    group.sortPriority,
                    group.id?.let { employeeTypeService.findDtoByEmployeeGroupId(it) } ?: emptyList()
                )
            }.sortedBy { it.groupName }

    fun getGroupsDto(companyId: Long) = employeeGroupRepository.findGroupsDto(companyId)
    fun getGroupDto(groupId: Long) = employeeGroupRepository.findGroupDto(groupId)
    fun getGroup(groupId: Long): EmployeeGroup? = employeeGroupRepository.findById(groupId).orElse(null)

    fun getGroupTypes(groupId: Long) = employeeGroupRepository.findGroupDto(groupId)?.let { group ->
        EmployeeGroupTypesDto(
            group.id,
            group.groupName,
            group.enableEmailNotification,
            group.emoji,
            group.sortPriority,
            group.id?.let { employeeTypeService.findDtoByEmployeeGroupId(it) } ?: emptyList()
        )
    }

    fun save(companyId: Long, employeeGroupsTypes: List<EmployeeGroupTypesDto>): List<EmployeeGroupTypesDto> {
        val company = companyService.findById(companyId)
        val existingGroupsTypes = getGroupsTypes(companyId)

        // Delete types
        existingGroupsTypes.forEach { gts ->
            gts.employeeTypes.forEach { t ->
                deleteTypeIfNotExists(gts.id, t.id, employeeGroupsTypes)
            }
        }

        // Delete groups
        existingGroupsTypes.forEach { gts ->
            val noneExists = employeeGroupsTypes.none { gtDto -> gts.id?.equals(gtDto.id) == true }
            if (noneExists) gts.id?.let { id -> employeeGroupRepository.deleteById(id) }
        }

        // Save Groups & Types
        val savedEmployeeGroups = employeeGroupsTypes.map { egDto ->
            val group: EmployeeGroup = getOrCreateGroupEntity(company, egDto)
            employeeGroupRepository.save(group)
            val employeeTypes: List<EmployeeType> = employeeTypeService.updateGroupTypes(group, egDto.employeeTypes)
            EmployeeGroupTypesDto(group, employeeTypes)
        }.sortedBy { it.groupName }

        return savedEmployeeGroups
    }

    private fun getOrCreateGroupEntity(company: Company, egDto: EmployeeGroupTypesDto): EmployeeGroup {
        return egDto.id
            ?.let { id ->
                if (id > 0) employeeGroupRepository.findById(id)
                    .map { group ->
                        group.groupName = egDto.groupName
                        group.enableEmailNotification = egDto.enableEmailNotification
                        group.emoji = egDto.emoji
                        group.sortPriority = egDto.sortPriority
                        group
                    }
                    .orElse(null) else null
            }
            ?: EmployeeGroup(
                null, egDto.groupName, company, egDto.enableEmailNotification,
                egDto.emoji, egDto.sortPriority
            )
    }

    private fun deleteTypeIfNotExists(
        existingGroupId: Long?, existingTypeId: Long?,
        newEmployeeGroupsTypes: List<EmployeeGroupTypesDto>
    ) {

        val groupAndTypeFound = newEmployeeGroupsTypes.any { gts ->
            gts.employeeTypes.any { ts -> gts.id == existingGroupId && ts.id == existingTypeId }
        }

        if (!groupAndTypeFound) {
            employeeTypeService.deleteType(existingTypeId)
        }
    }

    fun findEmailEnabledGroupIds(companyId: Long) = employeeGroupRepository.findEmailEnabledGroupIds(companyId)
}