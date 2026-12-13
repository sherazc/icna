package com.sc.clinic.dto

data class PicklistOptionDto (
    var id: Long,
    var picklistKey: String,
    var picklistValue: String,
    var displayValue: String,
    var displayImageUrl: String
)