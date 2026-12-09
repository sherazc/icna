package com.sc.clinic.controller

import com.sc.clinic.dto.ScheduleDto
import com.sc.clinic.service.ScheduleService
import com.sc.clinic.service.model.AuthRole
import com.sc.clinic.service.model.JwtClaim
import com.sc.clinic.service.security.PermissionValidator
import org.springframework.security.access.prepost.PreAuthorize
import org.springframework.security.core.annotation.AuthenticationPrincipal
import org.springframework.security.oauth2.jwt.Jwt
import org.springframework.web.bind.annotation.*

@RequestMapping("/api/schedule")
@RestController
class ScheduleController(private val scheduleService: ScheduleService,
                         private val permissionValidator: PermissionValidator
) {

    @PreAuthorize("hasAnyAuthority(T(com.sc.clinic.service.model.AuthRole).BASIC_USER)")
    @PostMapping
    fun scheduleUser(@RequestBody schedule: ScheduleDto) = scheduleService.scheduleUser(schedule)

    @PreAuthorize("hasAnyAuthority(T(com.sc.clinic.service.model.AuthRole).BASIC_USER)")
    @PutMapping("/move")
    fun moveUser(@RequestBody schedule: ScheduleDto, @AuthenticationPrincipal jwt: Jwt): ScheduleDto {
        val userProfileId = jwt.getClaimAsString(JwtClaim.userProfileId.value)?.toLong()
        val roles = jwt.getClaimAsStringList(JwtClaim.roles.value)

        permissionValidator.validateSelfOrHasRoles(
            userProfileId,
            roles,
            schedule.userProfileId,
            listOf(AuthRole.ADMIN.name, AuthRole.MASTER.name))

        return scheduleService.moveUser(schedule)
    }

    @PreAuthorize("hasAnyAuthority(T(com.sc.clinic.service.model.AuthRole).BASIC_USER)")
    @DeleteMapping("/operation-day/{operationDayId}/user-profile/{userProfileId}")
    fun unscheduleUser(@PathVariable operationDayId: Long, @PathVariable userProfileId: Long) =
        scheduleService.unscheduleUser(operationDayId, userProfileId)
}