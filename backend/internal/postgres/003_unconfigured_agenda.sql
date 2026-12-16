ALTER TABLE businesses
    DROP CONSTRAINT businesses_check,
    DROP CONSTRAINT businesses_weekdays_check,
    ADD CONSTRAINT businesses_schedule_check CHECK (
        (opens_at = 0 AND closes_at = 0 AND cardinality(weekdays) = 0)
        OR (
            closes_at < 1440 AND closes_at > opens_at
            AND cardinality(weekdays) > 0
            AND weekdays <@ ARRAY[0,1,2,3,4,5,6]::smallint[]
        )
    );
