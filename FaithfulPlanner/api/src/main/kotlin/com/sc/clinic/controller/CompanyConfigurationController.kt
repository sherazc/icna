package com.sc.clinic.controller

import com.sc.clinic.dto.CompanyConfigurationDto
import com.sc.clinic.service.configuration.CompanyConfigurationService
import org.springframework.http.ResponseEntity
import org.springframework.security.access.prepost.PreAuthorize
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PathVariable
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController

@RestController
@RequestMapping(value = ["/api/company/{companyId}/configuration"])
class CompanyConfigurationController(private val companyConfigurationService: CompanyConfigurationService) {

    @GetMapping
    @PreAuthorize("hasAnyAuthority(T(com.sc.clinic.service.model.AuthRole).BASIC_USER)")
    fun getByCompanyId(@PathVariable companyId: Long) = companyConfigurationService.getByCompanyId(companyId)

    @GetMapping("/name/{configurationName}")
    @PreAuthorize("hasAnyAuthority(T(com.sc.clinic.service.model.AuthRole).BASIC_USER)")
    fun getByCompanyId(
        @PathVariable companyId: Long,
        @PathVariable configurationName: String
    ): ResponseEntity<CompanyConfigurationDto> {
        val companyConfiguration =
            companyConfigurationService.getByCompanyIdAndConfigurationName(companyId, configurationName)
        return companyConfiguration?.let { ResponseEntity.ok(it) } ?: ResponseEntity.notFound().build()
    }

    @PostMapping
    @PreAuthorize("hasAnyAuthority(T(com.sc.clinic.service.model.AuthRole).ADMIN)")
    fun save(
        @PathVariable companyId: Long,
        @RequestBody companyConfigurations: List<CompanyConfigurationDto>
    ) = companyConfigurationService.save(companyId, companyConfigurations)
}
