package com.sc.clinic.entity

import com.sc.clinic.service.model.ConfigurationDatatype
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

    @Enumerated(EnumType.STRING)
    @Column(name = "configuration_datatype", nullable = false)
    var configurationDatatype: ConfigurationDatatype,

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "picklist_group_name")
    var picklistGroup: PicklistGroup?,

    @Column(name = "label", nullable = false)
    var label: String,

    @Column(name = "default_value", columnDefinition = "text", nullable = false)
    var defaultValue: String,

    @Column(name = "description", columnDefinition = "text", nullable = false)
    var description: String,

    @Column(name = "display_image_url", length = 1024)
    var displayImageUrl: String?
)
