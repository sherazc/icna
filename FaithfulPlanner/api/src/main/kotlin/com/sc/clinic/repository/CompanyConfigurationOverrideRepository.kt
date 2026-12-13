package com.sc.clinic.repository

import com.sc.clinic.entity.CompanyConfigurationOverride
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.stereotype.Repository

@Repository
interface CompanyConfigurationOverrideRepository : JpaRepository<CompanyConfigurationOverride, Long> {

    fun findByCompanyId(companyId: Long): List<CompanyConfigurationOverride>

    fun findByCompanyIdAndCompanyConfigurationDefaultId(
        companyId: Long,
        companyConfigurationDefaultId: Long
    ): CompanyConfigurationOverride?
}
