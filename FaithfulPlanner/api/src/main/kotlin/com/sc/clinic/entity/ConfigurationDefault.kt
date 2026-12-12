package com.sc.clinic.entity

import jakarta.persistence.*

@Entity
@Table(name = "configuration_default")
class ConfigurationDefault(
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    var id: Long?,

    @Column(name = "sort_order", nullable = false)
    var sortOrder: Int,

    @Column(name = "configuration_name", nullable = false)
    var configurationName: String,

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "configuration_datatype_name", nullable = false)
    var configurationDatatype: ConfigurationDatatype,

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "picklist_group_name")
    var picklistGroup: PicklistGroup?,

    @Column(name = "label")
    var label: String,

    @Column(name = "default_value", columnDefinition = "text")
    var defaultValue: String,

    @Column(name = "description", columnDefinition = "text")
    var description: String,

    @Column(name = "display_image_url", length = 1024)
    var displayImageUrl: String?
)
