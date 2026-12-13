package com.sc.clinic.dto

data class CompanyConfigurationDto(
    var id: Long,
    var companyId: Long,
    var sortOrder: Int,
    var configurationName: String,
    var configurationValue: String,
    var label: String,
    var description: String,
    var displayImageUrl: String?,
    var picklistGroupName: String?,
    var picklistOptions: MutableList<PicklistOptionDto> = mutableListOf()
)
