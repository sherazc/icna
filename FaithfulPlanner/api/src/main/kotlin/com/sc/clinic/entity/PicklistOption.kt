package com.sc.clinic.entity

import jakarta.persistence.*

@Entity
@Table(name = "picklist_option")
class PicklistOption(
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    var id: Long?,

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "picklist_group_name", nullable = false)
    var picklistGroup: PicklistGroup,

    @Column(name = "picklist_key", nullable = false)
    var picklistKey: String,

    @Column(name = "picklist_value")
    var picklistValue: String?,

    @Column(name = "display_value")
    var displayValue: String?,

    @Column(name = "display_image_url", length = 1024)
    var displayImageUrl: String?
)
