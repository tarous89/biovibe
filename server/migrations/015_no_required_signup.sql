-- Nobody has to sign up before stage 3 any more. The switch stays: a stage number asks from that stage on, 0 never.
update setting set value = '0' where key = 'signin_from';
