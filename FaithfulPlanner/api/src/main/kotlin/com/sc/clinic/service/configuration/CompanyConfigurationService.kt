package com.sc.clinic.service.configuration

import com.sc.clinic.dto.CompanyConfigurationDto
import com.sc.clinic.entity.CompanyConfigurationOverride
import com.sc.clinic.exception.ScBadRequestException
import com.sc.clinic.repository.CompanyConfigurationDefaultRepository
import com.sc.clinic.repository.CompanyConfigurationOverrideRepository
import com.sc.clinic.repository.CompanyRepository
import com.sc.clinic.repository.PicklistRepository
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional

@Service
class CompanyConfigurationService(
    private val companyConfigurationDefaultRepository: CompanyConfigurationDefaultRepository,
    private val companyConfigurationOverrideRepository: CompanyConfigurationOverrideRepository,
    private val companyRepository: CompanyRepository,
    private val picklistRepository: PicklistRepository
) {

    fun getByCompanyId(companyId: Long): List<CompanyConfigurationDto> {
        val companyConfigurations: List<CompanyConfigurationDto> =
            companyConfigurationDefaultRepository.findAll()
                .map { CompanyConfigurationDto(companyId, it) }
                .map { ccDto ->
                    val defaultId = ccDto.id
                    companyConfigurationOverrideRepository
                        .findByCompanyIdAndCompanyConfigurationDefaultId(companyId, defaultId)
                        ?.let { ccDto.configurationValue = it.overrideValue }
                    ccDto
                }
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

    fun getByCompanyIdAndConfigurationName(companyId: Long, configurationName: String): CompanyConfigurationDto? {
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

    @Transactional
    fun save(companyId: Long, companyConfigurations: List<CompanyConfigurationDto>): List<CompanyConfigurationDto> {
        val defaultsByName = companyConfigurationDefaultRepository.findAll().associateBy { it.configurationName }
        val existingOverridesByDefaultId = companyConfigurationOverrideRepository.findByCompanyId(companyId)
            .associateBy { it.companyConfigurationDefault.id }
        val company = companyRepository.getReferenceById(companyId)

        val savedConfigurations = companyConfigurations.map { configuration ->
            val configurationDefault = defaultsByName[configuration.configurationName]
                ?: throw ScBadRequestException(
                    "configurationName",
                    "Configuration does not exist. ${configuration.configurationName}"
                )
            val existingOverride = existingOverridesByDefaultId[configurationDefault.id]

            val savedId = if (configuration.configurationValue == configurationDefault.defaultValue) {
                existingOverride?.let { companyConfigurationOverrideRepository.delete(it) }
                configurationDefault.id
            } else {
                val override = existingOverride?.apply { overrideValue = configuration.configurationValue }
                    ?: CompanyConfigurationOverride(
                        null,
                        company,
                        configurationDefault,
                        configuration.configurationValue
                    )
                companyConfigurationOverrideRepository.save(override).id
            }

            configuration.copy(id = savedId ?: 0, companyId = companyId)
        }

        val submittedDefaultIds = companyConfigurations
            .mapNotNull { defaultsByName[it.configurationName]?.id }
            .toSet()
        existingOverridesByDefaultId
            .filterKeys { it !in submittedDefaultIds }
            .values
            .forEach { companyConfigurationOverrideRepository.delete(it) }

        return savedConfigurations
    }
}

