import { createClient } from '@supabase/supabase-js';
const url = 'https://aiuszlttqawusetbkebd.supabase.co';
const anonKey = 'sb_publishable_tzXDNT_qAqsjl_6TxAUT3Q_CY1h3Tq8';
export const supabase = createClient(url, anonKey);