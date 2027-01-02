package com.sc.clinic.dto

data class EmployeeGroupDto(
    var id: Long?,
    var groupName: String,
    var enableEmailNotification: Boolean = true,
    var emoji: String? = null,
    var sortPriority: Int = 0
)
