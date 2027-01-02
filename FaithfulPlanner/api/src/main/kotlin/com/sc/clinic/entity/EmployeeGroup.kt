package com.sc.clinic.entity

import jakarta.persistence.*

@Entity
@Table(name = "employee_group")
class EmployeeGroup(
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    var id: Long?,

    @Column(name = "group_name", nullable = false)
    var groupName: String,

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "company_id", nullable = false)
    var company: Company,

    @Column(name = "enable_email_notification", nullable = false)
    var enableEmailNotification: Boolean = true,

    @Column(name = "emoji")
    var emoji: String? = null,

    @Column(name = "sort_priority", nullable = false)
    var sortPriority: Int = 0
)

