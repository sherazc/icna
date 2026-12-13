package com.sc.clinic.service.configuration

import com.sc.clinic.dto.CompanyConfigurationDto
import com.sc.clinic.repository.CompanyConfigurationDefaultRepository
import com.sc.clinic.repository.CompanyConfigurationOverrideRepository
import com.sc.clinic.repository.PicklistRepository
import org.springframework.stereotype.Service

@Service
class CompanyConfigurationService(
    private val companyConfigurationDefaultRepository: CompanyConfigurationDefaultRepository,
    private val companyConfigurationOverrideRepository: CompanyConfigurationOverrideRepository,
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
        val configurationDefault =
            companyConfigurationDefaultRepository.findByConfigurationName(configurationName) ?: return null

        val configuration = CompanyConfigurationDto(companyId, configurationDefault)

        val defaultId = configurationDefault.id
        if (defaultId != null) {
            companyConfigurationOverrideRepository
                .findByCompanyIdAndCompanyConfigurationDefaultId(companyId, defaultId)
                ?.let { configuration.configurationValue = it.overrideValue }
        }

        configuration.picklistGroupName?.let {
            configuration.picklistOptions = picklistRepository.findByPicklistGroupName(it).toMutableList()
        }

        return configuration
    }
}

