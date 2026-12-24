-- What the buyer agreed to before paying, in the words shown, and when the confirmation went out by email.
alter table purchase add column agreed text, add column agreed_at timestamptz, add column mailed_at timestamptz;
