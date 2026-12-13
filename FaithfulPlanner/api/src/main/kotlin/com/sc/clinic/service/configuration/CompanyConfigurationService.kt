package com.sc.clinic.service.configuration

import com.sc.clinic.dto.CompanyConfigurationDto
import com.sc.clinic.repository.CompanyConfigurationDefaultRepository
import com.sc.clinic.repository.PicklistRepository
import org.springframework.stereotype.Service

@Service
class CompanyConfigurationService(
    private val companyConfigurationDefaultRepository: CompanyConfigurationDefaultRepository,
    private val picklistRepository: PicklistRepository
) {

    fun getByCompanyId(companyId: Long): List<CompanyConfigurationDto> {
        val companyConfigurations: List<CompanyConfigurationDto> =
            companyConfigurationDefaultRepository.findAll()
                .map { CompanyConfigurationDto(companyId, it) }
                .sortedBy { it.sortOrder }

        companyConfigurations.forEach { cc ->
            val picklistGroupName = cc.picklistGroupName
            if (picklistGroupName != null) {
                val picklistOptions = picklistRepository.findByPicklistGroupName(picklistGroupName).toMutableList()
                cc.picklistOptions = picklistOptions
            }
        }

        return companyConfigurations
    }

    fun getByCompanyIdAndConfigurationName(companyId: Long, configurationName: String) : CompanyConfigurationDto? {

        TODO()
    }
}

