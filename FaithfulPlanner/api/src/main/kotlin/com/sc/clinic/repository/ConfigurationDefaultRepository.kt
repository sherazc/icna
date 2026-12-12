package com.sc.clinic.repository

import com.sc.clinic.entity.ConfigurationDefault
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.stereotype.Repository

@Repository
interface ConfigurationDefaultRepository : JpaRepository<ConfigurationDefault, Long> {

    fun findAllByOrderBySortOrder(): List<ConfigurationDefault>

    fun findByConfigurationName(configurationName: String): ConfigurationDefault?
}
