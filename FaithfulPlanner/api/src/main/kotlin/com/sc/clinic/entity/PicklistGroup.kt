package com.sc.clinic.entity

import jakarta.persistence.*

@Entity
@Table(name = "picklist_group")
class PicklistGroup(
    @Id
    @Column(name = "picklist_group_name")
    var picklistGroupName: String
)
