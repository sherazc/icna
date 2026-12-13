package com.sc.clinic.entity

import jakarta.persistence.*

@Entity
@Table(name = "company_configuration_override")
class CompanyConfigurationOverride(
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    var id: Long?,

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "company_id", nullable = false)
    var company: Company,

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "company_configuration_default_id", nullable = false)
    var companyConfigurationDefault: CompanyConfigurationDefault,

    @Column(name = "override_value", columnDefinition = "text")
    var overrideValue: String
)
