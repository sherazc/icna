package com.sc.clinic.entity

import com.sc.clinic.service.model.ConfigurationDatatype
import jakarta.persistence.*


// Named it company_configuration_default because in future there will be system_configuration_default and system_configuration
@Entity
@Table(name = "company_configuration_default")
class CompanyConfigurationDefault(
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

    @Column(name = "validation_regular_expression", length = 1024, nullable = false)
    var validationRegularExpression: String,

    @Column(name = "description", columnDefinition = "text", nullable = false)
    var description: String,

    @Column(name = "display_image_url", length = 1024)
    var displayImageUrl: String?
)
