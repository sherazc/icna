package com.sc.clinic.service.configuration

import com.sc.clinic.dto.CompanyConfigurationDto
import com.sc.clinic.repository.CompanyConfigurationDefaultRepository
import org.springframework.stereotype.Service

@Service
class CompanyConfigurationService(
    private val companyConfigurationDefaultRepository: CompanyConfigurationDefaultRepository
) {

    fun getConfigurationByCompanyId(companyId: Long): List<CompanyConfigurationDto> {

        TODO()
    }
}