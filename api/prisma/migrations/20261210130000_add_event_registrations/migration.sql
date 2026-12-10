ALTER TABLE "events" ADD COLUMN     "firstPublishedAt" TIMESTAMP(3);

CREATE TABLE "event_forms" (
    "eventId" TEXT NOT NULL,
    "enabled" BOOLEAN NOT NULL DEFAULT false,
    "membersOnly" BOOLEAN NOT NULL DEFAULT false,
    "capacity" INTEGER NOT NULL,
    "fields" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "event_forms_pkey" PRIMARY KEY ("eventId")
);

CREATE TABLE "event_registrations" (
    "id" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "userId" TEXT,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "answers" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "event_registrations_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "event_registrations_eventId_email_key" ON "event_registrations"("eventId", "email");

CREATE UNIQUE INDEX "event_registrations_eventId_userId_key" ON "event_registrations"("eventId", "userId");

ALTER TABLE "event_forms" ADD CONSTRAINT "event_forms_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "events"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "event_registrations" ADD CONSTRAINT "event_registrations_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "events"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "event_registrations" ADD CONSTRAINT "event_registrations_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;


UPDATE "events" SET "firstPublishedAt" = "updatedAt" WHERE "published" = true;

ALTER TABLE "event_forms" ADD CONSTRAINT "event_forms_capacity_check" CHECK ("capacity" BETWEEN 1 AND 100000);
ALTER TABLE "event_forms" ADD CONSTRAINT "event_forms_fields_check" CHECK (jsonb_typeof("fields") = 'array');
ALTER TABLE "event_registrations" ADD CONSTRAINT "event_registrations_email_check" CHECK ("email" = lower("email"));

CREATE FUNCTION "prevent_locked_event_form_change"() RETURNS trigger AS $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM "events"
    WHERE "id" = COALESCE(NEW."eventId", OLD."eventId") AND "firstPublishedAt" IS NOT NULL
  ) THEN
    RAISE EXCEPTION 'event form is locked after publication';
  END IF;
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER "event_forms_lock"
BEFORE INSERT OR UPDATE OR DELETE ON "event_forms"
FOR EACH ROW EXECUTE FUNCTION "prevent_locked_event_form_change"();
