create table picklist_group
(
    picklist_group_name varchar(255) primary key
);

create table picklist_option
(
    id                  bigserial    not null primary key,
    picklist_group_name varchar(255) not null,
    picklist_key        varchar(255) not null,
    picklist_value      varchar(255) not null,
    display_value       varchar(255) not null,
    display_image_url   varchar(1024),
    constraint fk_picklist_picklist_group
        foreign key (picklist_group_name)
            references picklist_group (picklist_group_name)
);

/*
Named it company_configuration_default because in future there
will be system_configuration_default and system_configuration
*/
create table company_configuration_default
(
    id                     bigserial    not null primary key,
    sort_order             int          not null default 0,
    configuration_name     varchar(255) not null,
    configuration_datatype varchar(255) not null,
    picklist_group_name    varchar(255),
    label                  varchar(255) not null,
    default_value          text         not null,
    validation_regular_expression varchar(1024) not null,
    description            text         not null,
    display_image_url      varchar(1024),
    constraint fk_configuration_default_picklist_group
        foreign key (picklist_group_name)
            references picklist_group (picklist_group_name)
);

create table company_configuration_override
(
    id                               bigserial not null primary key,
    company_id                       bigint    not null,
    company_configuration_default_id bigint    not null,
    override_value                   text      not null,
    constraint fk_company_configuration_override_company
        foreign key (company_id)
            references company (id) on delete cascade,
    constraint fk_company_configuration_override_configuration_default
        foreign key (company_configuration_default_id)
            references company_configuration_default (id) on delete cascade
);

create index idx_company_configuration_override_company
    on company_configuration_override (company_id);

insert into company_configuration_default (sort_order, configuration_name, configuration_datatype, label, default_value,
                                           validation_regular_expression, description)
values (10, 'notification.operation.day', 'BOOLEAN', 'Operation Day Notification', 'false',
        '^(true|false)$',
        'Enables or disables operation day email notifications.');

-- Company UI theme moves from company.ui_theme_id to company configuration (existing themes are not migrated).
insert into picklist_group (picklist_group_name)
values ('ui_theme');

insert into picklist_option (picklist_group_name, picklist_key, picklist_value, display_value)
values ('ui_theme', 'DEFAULT', '0', 'Default'),
       ('ui_theme', 'LIGHT_BLUE', '10', 'Light Blue'),
       ('ui_theme', 'LIGHT_GREEN', '20', 'Light Green'),
       ('ui_theme', 'LIGHT_ORANGE', '30', 'Light Orange'),
       ('ui_theme', 'LIGHT_PURPLE', '40', 'Light Purple'),
       ('ui_theme', 'LIGHT_RED', '50', 'Light Red'),
       ('ui_theme', 'DARK', '60', 'Dark'),
       ('ui_theme', 'DARK_AMBER', '70', 'Dark Amber'),
       ('ui_theme', 'DARK_GRAY', '80', 'Dark Gray'),
       ('ui_theme', 'DARK_GREEN', '90', 'Dark Green'),
       ('ui_theme', 'DARK_SLATE', '100', 'Dark Slate'),
       ('ui_theme', 'DARK_TEAL', '110', 'Dark Teal');

insert into company_configuration_default (sort_order, configuration_name, configuration_datatype, picklist_group_name,
                                           label, default_value, validation_regular_expression, description)
values (5, 'ui.theme', 'PICKLIST', 'ui_theme', 'Theme', '0',
        '^(0|10|20|30|40|50|60|70|80|90|100|110)$',
        'Color theme of the application.');

alter table company
    drop column ui_theme_id;

alter table employee_group
    add column enable_email_notification boolean not null default true;
