package com.sc.clinic.service

import com.sc.clinic.dto.EmployeeGroupDto
import com.sc.clinic.dto.EmployeeTypeDto
import com.sc.clinic.dto.OpDayDetailDto
import com.sc.clinic.dto.OpDayDetailEmployeeGroupDto
import com.sc.clinic.dto.OpDayDetailUserProfileDto
import com.sc.clinic.dto.OperationDayDto
import com.sc.clinic.dto.ScheduleDto
import com.sc.clinic.repository.OperationDayRepository
import com.sc.clinic.repository.OperationDaySpecification
import com.sc.clinic.util.DateUtils
import org.springframework.data.domain.Sort
import org.springframework.data.jpa.domain.Specification
import org.springframework.stereotype.Service
import kotlin.collections.map

@Service
class OpDayDetailService(
    private val operationDayRepository: OperationDayRepository,
    private val employeeGroupService: EmployeeGroupService,
    private val userProfileService: UserProfileService,
    private val scheduleService: ScheduleService
) {
    fun find(companyId: Long, before: String?, after: String?): List<OpDayDetailDto> {
        val beforeDate = DateUtils.isoToDate(before)
        val afterDate = DateUtils.isoToDate(after)

        val specification = Specification.where(OperationDaySpecification.ofCompany(companyId))
            .and(OperationDaySpecification.before(beforeDate))
            .and(OperationDaySpecification.after(afterDate))

        val groups = employeeGroupService.getGroupsDto(companyId);
        val operationDayDetails = operationDayRepository.findAll(specification, Sort.by("serviceDate").descending())
            .map { OperationDayDto(it) }
            .map { od ->
                val odd = OpDayDetailDto(od.id ?: 0, od.companyId, od.serviceDateString, od.notes, od.serviceHours)
                odd.requiredOperationDayTeams = od.requiredOperationDayTeams
                populateGroups(companyId, groups, odd)
                odd
            }
        return operationDayDetails
    }

    fun getOpDayDetail(companyId: Long, operationDayId: Long): OpDayDetailDto? {
        val operationDayOptional = operationDayRepository
            .findById(operationDayId)
            .map { OperationDayDto(it) }

        val operationDayDetails =  if (operationDayOptional.isEmpty) {
            null
        } else {
            val groups = employeeGroupService.getGroupsDto(companyId);
            val operationDay = operationDayOptional.get()
            val odd = OpDayDetailDto(
                operationDay.id ?: 0,
                operationDay.companyId,
                operationDay.serviceDateString,
                operationDay.notes,
                operationDay.serviceHours)
            odd.requiredOperationDayTeams = operationDay.requiredOperationDayTeams
            populateGroups(companyId, groups, odd)
            odd
        }
        return operationDayDetails
    }

    private fun populateGroups(
        companyId: Long, groups: List<EmployeeGroupDto>,
        odd: OpDayDetailDto
    ) {
        val assignments = scheduleService.findByOperationDay(odd.id ?: 0).associateBy { it.userProfileId }
        groups.forEach { g ->
            val oddGroup = OpDayDetailEmployeeGroupDto(g.id ?: 0, g.groupName, g.emoji, g.sortPriority)
            populateEmployee(companyId, oddGroup.id, odd.id ?: 0, assignments, oddGroup.users)
            odd.groups.add(oddGroup)
        }
    }

    private fun populateEmployee(
        companyId: Long, groupId: Long, operationDayId: Long,
        assignments: Map<Long, ScheduleDto>,
        oddUsers: MutableList<OpDayDetailUserProfileDto>
    ) {
        userProfileService.findGroupScheduledUsers(companyId, groupId, operationDayId, true)
            .forEach { up ->
                val oddUser = OpDayDetailUserProfileDto(
                    up.id ?: 0,
                    up.email,
                    up.firstName ?: "",
                    up.lastName ?: "",
                    up.phoneNumber ?: "",
                    assignment = assignments[up.id]
                )
                populateType(up.employeeTypes, oddUser.types)
                oddUsers.add(oddUser)
            }
    }

    private fun populateType(types: List<EmployeeTypeDto>, oddTypes: MutableList<EmployeeTypeDto>) {
        types.forEach { oddTypes.add(EmployeeTypeDto(it.id ?: 0, it.typeName)) }
    }
}
