alter table user_profile
    add column active boolean not null default true;

alter table operation_day
    add column active boolean not null default true;