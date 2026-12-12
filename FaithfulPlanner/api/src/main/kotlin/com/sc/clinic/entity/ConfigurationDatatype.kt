package com.sc.clinic.entity

import jakarta.persistence.*

@Entity
@Table(name = "configuration_datatype")
class ConfigurationDatatype(
    @Id
    @Column(name = "configuration_datatype_name")
    var configurationDatatypeName: String
)
