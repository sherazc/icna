package com.sc.clinic.repository

import com.sc.clinic.entity.CompanyConfigurationDefault
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.stereotype.Repository

@Repository
interface CompanyConfigurationDefaultRepository : JpaRepository<CompanyConfigurationDefault, Long> {

    fun findByConfigurationName(configurationName: String): CompanyConfigurationDefault?
}
