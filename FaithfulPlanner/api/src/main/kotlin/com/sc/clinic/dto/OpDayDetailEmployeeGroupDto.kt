package com.sc.clinic.dto

data class OpDayDetailEmployeeGroupDto(
    var id: Long = 0,
    var groupName: String = "",
    var emoji: String? = null,
    var sortPriority: Int = 0,
    var users: MutableList<OpDayDetailUserProfileDto> = mutableListOf()
)