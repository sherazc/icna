package com.sc.clinic.dto

import com.sc.clinic.entity.EmployeeGroup
import com.sc.clinic.entity.EmployeeType

data class EmployeeGroupTypesDto(
    var id: Long?,
    var groupName: String,
    var enableEmailNotification: Boolean = true,
    var emoji: String? = null,
    var sortPriority: Int = 0,
    var employeeTypes: List<EmployeeTypeDto> = mutableListOf()
) {
    constructor(group: EmployeeGroup, types: List<EmployeeType>):this (
        group.id,
        group.groupName,
        group.enableEmailNotification,
        group.emoji,
        group.sortPriority,
        types.map { EmployeeTypeDto(it) }.sortedBy { it.typeName }
    )
}

