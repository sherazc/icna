package com.sc.clinic.controller

import com.sc.clinic.dto.PasswordUpdateDto
import com.sc.clinic.dto.UserProfileActiveFilter
import com.sc.clinic.dto.UserProfileDto
import com.sc.clinic.service.UserProfileService
import com.sc.clinic.service.model.AuthRole
import com.sc.clinic.service.model.JwtClaim
import com.sc.clinic.service.security.PermissionValidator
import org.springframework.http.ResponseEntity
import org.springframework.security.access.prepost.PreAuthorize
import org.springframework.security.core.annotation.AuthenticationPrincipal
import org.springframework.security.oauth2.jwt.Jwt
import org.springframework.web.bind.annotation.DeleteMapping
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PathVariable
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RequestParam
import org.springframework.web.bind.annotation.RestController

@RestController
@RequestMapping("/api/company/{companyId}/user-profile")
class UserProfileController(
    val userProfileService: UserProfileService,
    private val permissionValidator: PermissionValidator
) {
    @DeleteMapping("/{userProfileId}")
    @PreAuthorize("hasAnyAuthority(T(com.sc.clinic.service.model.AuthRole).ADMIN)")
    fun deleteUser(@PathVariable companyId: Long, @PathVariable userProfileId: Long) =
        userProfileService.deleteUser(userProfileId)

    @GetMapping("/{userProfileId}")
    @PreAuthorize("hasAnyAuthority(T(com.sc.clinic.service.model.AuthRole).BASIC_USER)")
    fun getUser(@PathVariable companyId: Long, @PathVariable userProfileId: Long): ResponseEntity<UserProfileDto> =
        userProfileService.getUserDto(userProfileId)?.let { ResponseEntity.ok(it) } ?: ResponseEntity.notFound().build()

    @GetMapping("/group/{groupId}")
    @PreAuthorize("hasAnyAuthority(T(com.sc.clinic.service.model.AuthRole).BASIC_USER)")
    fun getUserProfiles(
        @PathVariable companyId: Long, @PathVariable groupId: Long,
        @RequestParam(defaultValue = "ACTIVE", required = false, name = "active") activeFilter: UserProfileActiveFilter
    ) =
        userProfileService.findUserProfiles(companyId, groupId, activeFilter)

    @GetMapping("/group/{groupId}/has-users")
    @PreAuthorize("hasAnyAuthority(T(com.sc.clinic.service.model.AuthRole).BASIC_USER)")
    fun hasUserProfiles(@PathVariable companyId: Long, @PathVariable groupId: Long) =
        userProfileService.hasUserProfiles(companyId, groupId)

    /**
     * This endpoint create or edit UserProfile to existing organization.
     *
     * Admin should be able to use it.
     *
     * Basic user should be able to update itself.
     */
    @PostMapping
    @PreAuthorize("hasAnyAuthority(T(com.sc.clinic.service.model.AuthRole).BASIC_USER)")
    fun saveUserProfileEmployeeTypes(
        @PathVariable companyId: Long,
        @RequestBody userProfileDto: UserProfileDto,
        @AuthenticationPrincipal jwt: Jwt,
        @RequestParam(required = false) makeAdmin: Boolean
    ): UserProfileDto {
        val selfUserProfileId = jwt.getClaimAsString(JwtClaim.userProfileId.value)?.toLong()
        val selfRoleStrings = jwt.getClaimAsStringList(JwtClaim.roles.value)

        permissionValidator.validateSelfOrHasRoles(
            selfUserProfileId,
            selfRoleStrings,
            userProfileDto.id,
            listOf(AuthRole.ADMIN.name)
        )

        return userProfileService.saveUserEmployee(
            companyId,
            userProfileDto,
            selfUserProfileId,
            selfRoleStrings,
            makeAdmin
        )
    }

    @GetMapping("/group/{groupId}/operation-day/{operationId}")
    @PreAuthorize("hasAnyAuthority(T(com.sc.clinic.service.model.AuthRole).BASIC_USER)")
    fun findGroupScheduledUsers(
        @PathVariable companyId: Long,
        @PathVariable groupId: Long,
        @PathVariable operationId: Long,
        @RequestParam(name = "scheduled", required = true) scheduled: Boolean
    ) = userProfileService.findGroupScheduledUsers(companyId, groupId, operationId, scheduled)

    @PostMapping("/password-update")
    @PreAuthorize("hasAnyAuthority(T(com.sc.clinic.service.model.AuthRole).BASIC_USER)")
    fun passwordUpdate(
        @PathVariable companyId: Long,
        @RequestBody passwordUpdateDto: PasswordUpdateDto,
        @AuthenticationPrincipal jwt: Jwt
    ): Boolean {
        val userProfileId = jwt.getClaimAsString(JwtClaim.userProfileId.value)?.toLong()
        val roles = jwt.getClaimAsStringList(JwtClaim.roles.value)

        permissionValidator.validateSelfOrHasRoles(
            userProfileId,
            roles,
            passwordUpdateDto.userProfileId,
            listOf(AuthRole.MASTER.name)
        )
        return userProfileService.passwordUpdate(passwordUpdateDto)
    }
}