package com.sc.clinic.dto

import com.sc.clinic.entity.CompanyConfigurationDefault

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
) {
    constructor(companyId: Long, companyConfigurationDefault: CompanyConfigurationDefault) : this(
        companyConfigurationDefault.id ?: 0,
        companyId,
        companyConfigurationDefault.sortOrder,
        companyConfigurationDefault.configurationName,
        companyConfigurationDefault.defaultValue,
        companyConfigurationDefault.label,
        companyConfigurationDefault.description,
        companyConfigurationDefault.displayImageUrl,
        companyConfigurationDefault.picklistGroup?.picklistGroupName,
        mutableListOf()
    )
}
