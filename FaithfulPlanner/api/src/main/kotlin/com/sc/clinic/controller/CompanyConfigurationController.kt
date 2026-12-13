package com.sc.clinic.controller

import com.sc.clinic.service.configuration.CompanyConfigurationService
import org.springframework.security.access.prepost.PreAuthorize
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PathVariable
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController

@RestController
@RequestMapping(value = ["/api/company/configuration"])
class CompanyConfigurationController(private val companyConfigurationService: CompanyConfigurationService) {

    @GetMapping("/{companyId}")
    @PreAuthorize("hasAnyAuthority(T(com.sc.clinic.service.model.AuthRole).BASIC_USER)")
    fun getConfigurationByCompanyId(@PathVariable companyId: Long) =
        companyConfigurationService.getConfigurationByCompanyId(companyId)
}