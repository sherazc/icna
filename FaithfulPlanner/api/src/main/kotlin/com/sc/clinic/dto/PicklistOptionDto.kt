package com.sc.clinic.dto

import com.sc.clinic.entity.PicklistOption

data class PicklistOptionDto(
    var id: Long,
    var picklistKey: String,
    var picklistValue: String,
    var displayValue: String,
    var displayImageUrl: String
) {
    constructor(picklistOption: PicklistOption) : this(
        picklistOption.id ?: 0,
        picklistOption.picklistKey,
        picklistOption.picklistValue,
        picklistOption.displayValue,
        picklistOption.displayImageUrl ?: ""
    )
}