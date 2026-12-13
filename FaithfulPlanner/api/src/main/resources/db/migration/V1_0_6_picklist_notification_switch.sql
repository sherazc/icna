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

create table configuration_datatype
(
    configuration_datatype_name varchar(255) primary key
);

insert into configuration_datatype (configuration_datatype_name)
values ('boolean'),
       ('text'),
       ('number'),
       ('date'),
       ('picklist');

create table configuration_default
(
    id                          bigserial    not null primary key,
    sort_order                  int          not null default 0,
    configuration_name          varchar(255) not null,
    configuration_datatype_name varchar(255) not null,
    picklist_group_name         varchar(255),
    label                       varchar(255) not null,
    default_value               text not null,
    description                 text not null,
    display_image_url           varchar(1024),
    constraint fk_configuration_default_configuration_datatype
        foreign key (configuration_datatype_name)
            references configuration_datatype (configuration_datatype_name),
    constraint fk_configuration_default_picklist_group
        foreign key (picklist_group_name)
            references picklist_group (picklist_group_name)
);

create table company_configuration_override
(
    id                       bigserial not null primary key,
    company_id               bigint    not null,
    configuration_default_id bigint    not null,
    override_value           text,
    constraint fk_company_configuration_override_company
        foreign key (company_id)
            references company (id) on delete cascade,
    constraint fk_company_configuration_override_configuration_default
        foreign key (configuration_default_id)
            references configuration_default (id) on delete cascade
);

create index idx_company_configuration_override_company
    on company_configuration_override (company_id);

insert into configuration_default (sort_order, configuration_name, configuration_datatype_name, label, default_value,
                                   description)
values (10, 'notification.operation.day', 'boolean', 'Operation Day Notification', 'false',
        'Enables or disables operation day notifications.');
