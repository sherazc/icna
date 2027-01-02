alter table employee_group add column emoji varchar(16);

alter table employee_group add column sort_priority integer not null default 0;

alter table operation_day add column service_hours integer not null default 1;
