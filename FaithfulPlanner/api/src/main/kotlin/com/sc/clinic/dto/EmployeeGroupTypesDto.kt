package com.sc.clinic.dto

import com.sc.clinic.entity.EmployeeGroup
import com.sc.clinic.entity.EmployeeType

data class EmployeeGroupTypesDto(
    var id: Long?,
    var groupName: String,
    var enableEmailNotification: Boolean = true,
    var employeeTypes: List<EmployeeTypeDto> = mutableListOf()
) {
    constructor(group: EmployeeGroup, types: List<EmployeeType>):this (
        group.id,
        group.groupName,
        group.enableEmailNotification,
        types.map { EmployeeTypeDto(it) }.sortedBy { it.typeName }
    )
}

