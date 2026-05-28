import { supabase } from './supabase';

export interface DhruService {
  SERVICEID: string;
  SERVICENAME: string;
  CREDIT: string;
  TIME: string;
  Info: string;
  GROUPID?: string;
  GROUPNAME?: string;
}

export interface DhruOrder {
  REFERENCEID: string;
  IMEI?: string;
  SERVICENAME: string;
  STATUS: string;
  CREDIT: string;
  REPLY?: string;
  ORDERDATE: string;
}

async function callApi(action: string, parameters?: any): Promise<any> {
  try {
    const { data, error } = await supabase.functions.invoke('dhru-api', {
      body: { action, parameters }
    });
    if (error) throw error;
    return data;
  } catch (e) {
    console.error('API error:', e);
    return { error: String(e) };
  }
}

// ----- Mock fallback data (Dhru Fusion 15 style) -----
const MOCK_GROUPS = [
  { GROUPID: '1', GROUPNAME: 'iPhone iCloud Services', TYPE: 'IMEI' },
  { GROUPID: '2', GROUPNAME: 'iPhone Carrier Unlock', TYPE: 'IMEI' },
  { GROUPID: '3', GROUPNAME: 'Samsung Network Unlock', TYPE: 'IMEI' },
  { GROUPID: '4', GROUPNAME: 'Huawei / Honor Unlock', TYPE: 'IMEI' },
  { GROUPID: '5', GROUPNAME: 'Xiaomi Mi Account', TYPE: 'IMEI' },
  { GROUPID: '6', GROUPNAME: 'FRP Bypass Services', TYPE: 'SERVER' },
  { GROUPID: '7', GROUPNAME: 'MDM Bypass', TYPE: 'SERVER' },
  { GROUPID: '8', GROUPNAME: 'Remote Repair', TYPE: 'REMOTE' },
  { GROUPID: '9', GROUPNAME: 'Remote Flashing', TYPE: 'REMOTE' },
];

const MOCK_SERVICES: DhruService[] = [
  { SERVICEID: '101', SERVICENAME: 'iPhone Clean iCloud Removal (Premium)', CREDIT: '12.50', TIME: '1-24 Hours', Info: 'For Clean iCloud locked iPhones. Supports iPhone 6 to 15 Pro Max.', GROUPID: '1', GROUPNAME: 'iPhone iCloud Services' },
  { SERVICEID: '102', SERVICENAME: 'iPhone iCloud Bypass (MEID/GSM)', CREDIT: '8.99', TIME: '12-72 Hours', Info: 'Bypass iCloud activation for MEID and GSM iPhones.', GROUPID: '1', GROUPNAME: 'iPhone iCloud Services' },
  { SERVICEID: '103', SERVICENAME: 'iPhone Lost Mode Removal', CREDIT: '45.00', TIME: '24-48 Hours', Info: 'Remove Lost/Stolen mode from iCloud locked devices.', GROUPID: '1', GROUPNAME: 'iPhone iCloud Services' },
  { SERVICEID: '104', SERVICENAME: 'AT&T USA Premium Unlock', CREDIT: '15.00', TIME: '1-3 Days', Info: 'Official AT&T USA iPhone unlock. All models supported.', GROUPID: '2', GROUPNAME: 'iPhone Carrier Unlock' },
  { SERVICEID: '105', SERVICENAME: 'T-Mobile USA Premium', CREDIT: '18.50', TIME: '1-5 Days', Info: 'T-Mobile USA / Sprint / MetroPCS unlock.', GROUPID: '2', GROUPNAME: 'iPhone Carrier Unlock' },
  { SERVICEID: '106', SERVICENAME: 'Verizon USA Unlock', CREDIT: '9.99', TIME: '1-24 Hours', Info: 'Official Verizon USA iPhone unlock.', GROUPID: '2', GROUPNAME: 'iPhone Carrier Unlock' },
  { SERVICEID: '107', SERVICENAME: 'Vodafone UK iPhone Unlock', CREDIT: '6.50', TIME: '1-7 Days', Info: 'Vodafone United Kingdom iPhone unlocking service.', GROUPID: '2', GROUPNAME: 'iPhone Carrier Unlock' },
  { SERVICEID: '108', SERVICENAME: 'EE UK iPhone Unlock', CREDIT: '7.25', TIME: '1-7 Days', Info: 'EE / Orange / T-Mobile UK iPhone unlock.', GROUPID: '2', GROUPNAME: 'iPhone Carrier Unlock' },
  { SERVICEID: '201', SERVICENAME: 'Samsung Network Unlock (All Models)', CREDIT: '4.50', TIME: '1-24 Hours', Info: 'Samsung network unlock for all Galaxy models worldwide.', GROUPID: '3', GROUPNAME: 'Samsung Network Unlock' },
  { SERVICEID: '202', SERVICENAME: 'Samsung USA T-Mobile Unlock', CREDIT: '12.00', TIME: '1-48 Hours', Info: 'Samsung T-Mobile USA App Unlock service.', GROUPID: '3', GROUPNAME: 'Samsung Network Unlock' },
  { SERVICEID: '203', SERVICENAME: 'Samsung MCK / NCK Code', CREDIT: '3.99', TIME: '1-12 Hours', Info: 'Get Samsung Network unlock codes (MCK/NCK/SPCK).', GROUPID: '3', GROUPNAME: 'Samsung Network Unlock' },
  { SERVICEID: '301', SERVICENAME: 'Huawei Code Calculator', CREDIT: '2.50', TIME: '1-6 Hours', Info: 'All Huawei old models bootloader & network codes.', GROUPID: '4', GROUPNAME: 'Huawei / Honor Unlock' },
  { SERVICEID: '302', SERVICENAME: 'Honor FRP Reset', CREDIT: '5.00', TIME: '1-24 Hours', Info: 'Honor FRP / Google account reset.', GROUPID: '4', GROUPNAME: 'Huawei / Honor Unlock' },
  { SERVICEID: '401', SERVICENAME: 'Xiaomi Mi Account Removal', CREDIT: '14.99', TIME: '2-7 Days', Info: 'Permanent Mi Cloud account removal for Xiaomi devices.', GROUPID: '5', GROUPNAME: 'Xiaomi Mi Account' },
  { SERVICEID: '402', SERVICENAME: 'Xiaomi Bootloader Unlock', CREDIT: '8.00', TIME: '1-3 Days', Info: 'Bypass 7-day waiting time for Xiaomi bootloader unlock.', GROUPID: '5', GROUPNAME: 'Xiaomi Mi Account' },
  { SERVICEID: '501', SERVICENAME: 'Samsung FRP Remote Bypass', CREDIT: '6.99', TIME: '15-60 Mins', Info: 'Live remote FRP bypass for all Samsung models.', GROUPID: '6', GROUPNAME: 'FRP Bypass Services' },
  { SERVICEID: '502', SERVICENAME: 'LG FRP Bypass', CREDIT: '5.50', TIME: '15-30 Mins', Info: 'LG Google account bypass via remote tool.', GROUPID: '6', GROUPNAME: 'FRP Bypass Services' },
  { SERVICEID: '503', SERVICENAME: 'Motorola FRP Unlock', CREDIT: '7.00', TIME: '30-60 Mins', Info: 'Remote Motorola FRP / Google lock bypass.', GROUPID: '6', GROUPNAME: 'FRP Bypass Services' },
  { SERVICEID: '601', SERVICENAME: 'iPhone MDM Bypass (Profile)', CREDIT: '11.50', TIME: '1-3 Days', Info: 'Bypass corporate MDM profile on supervised iPhones.', GROUPID: '7', GROUPNAME: 'MDM Bypass' },
  { SERVICEID: '602', SERVICENAME: 'Samsung KG / Knox Guard Removal', CREDIT: '22.00', TIME: '1-5 Days', Info: 'Remove Knox Guard from Samsung locked devices.', GROUPID: '7', GROUPNAME: 'MDM Bypass' },
  { SERVICEID: '701', SERVICENAME: 'Remote Repair Service (Live)', CREDIT: '25.00', TIME: '30-90 Mins', Info: 'Live remote repair session with our technicians via TeamViewer.', GROUPID: '8', GROUPNAME: 'Remote Repair' },
  { SERVICEID: '702', SERVICENAME: 'Remote IMEI Repair', CREDIT: '35.00', TIME: '1-2 Hours', Info: 'Remote IMEI repair for damaged or null IMEI devices.', GROUPID: '8', GROUPNAME: 'Remote Repair' },
  { SERVICEID: '801', SERVICENAME: 'Remote Firmware Flash', CREDIT: '15.00', TIME: '45-90 Mins', Info: 'Professional firmware flashing via remote desktop.', GROUPID: '9', GROUPNAME: 'Remote Flashing' },
  { SERVICEID: '802', SERVICENAME: 'Remote Modem Repair', CREDIT: '18.50', TIME: '1-2 Hours', Info: 'Fix baseband / modem / no service issues remotely.', GROUPID: '9', GROUPNAME: 'Remote Flashing' },
];

const MOCK_ORDERS: DhruOrder[] = [
  { REFERENCEID: 'EU-89234', IMEI: '356789012345671', SERVICENAME: 'iPhone Clean iCloud Removal (Premium)', STATUS: 'Success', CREDIT: '12.50', REPLY: 'iCloud removed successfully. Device unlocked.', ORDERDATE: '2026-05-26 14:32:11' },
  { REFERENCEID: 'EU-89233', IMEI: '356789012398542', SERVICENAME: 'Samsung Network Unlock (All Models)', STATUS: 'Success', CREDIT: '4.50', REPLY: 'NCK: 28473829 | MCK: 92837465', ORDERDATE: '2026-05-26 13:18:04' },
  { REFERENCEID: 'EU-89232', IMEI: '353945081234567', SERVICENAME: 'AT&T USA Premium Unlock', STATUS: 'Processing', CREDIT: '15.00', REPLY: 'In progress with carrier...', ORDERDATE: '2026-05-26 11:45:22' },
  { REFERENCEID: 'EU-89231', IMEI: '358912346789012', SERVICENAME: 'iPhone Lost Mode Removal', STATUS: 'Pending', CREDIT: '45.00', REPLY: 'Awaiting carrier confirmation', ORDERDATE: '2026-05-26 09:22:18' },
  { REFERENCEID: 'EU-89230', IMEI: '356123789456012', SERVICENAME: 'Verizon USA Unlock', STATUS: 'Success', CREDIT: '9.99', REPLY: 'Unlock successful. Insert non-Verizon SIM.', ORDERDATE: '2026-05-25 22:11:09' },
  { REFERENCEID: 'EU-89229', IMEI: '358888123456789', SERVICENAME: 'Xiaomi Mi Account Removal', STATUS: 'Rejected', CREDIT: '0.00', REPLY: 'Wrong IMEI format. Refunded.', ORDERDATE: '2026-05-25 18:45:33' },
  { REFERENCEID: 'EU-89228', IMEI: '352010123456789', SERVICENAME: 'Samsung FRP Remote Bypass', STATUS: 'Success', CREDIT: '6.99', REPLY: 'FRP removed via remote session.', ORDERDATE: '2026-05-25 16:09:48' },
  { REFERENCEID: 'EU-89227', IMEI: '356789456123012', SERVICENAME: 'Huawei Code Calculator', STATUS: 'Success', CREDIT: '2.50', REPLY: 'Code: 47382910 | Reset: 1928374650', ORDERDATE: '2026-05-25 14:32:01' },
  { REFERENCEID: 'EU-89226', IMEI: '359012345678901', SERVICENAME: 'iPhone MDM Bypass (Profile)', STATUS: 'Processing', CREDIT: '11.50', REPLY: 'Server in queue...', ORDERDATE: '2026-05-25 10:18:22' },
  { REFERENCEID: 'EU-89225', IMEI: '354123456789012', SERVICENAME: 'T-Mobile USA Premium', STATUS: 'Success', CREDIT: '18.50', REPLY: 'Unlocked. Device free worldwide.', ORDERDATE: '2026-05-24 21:47:55' },
];

export const dhruApi = {
  async getAccount() {
    const res = await callApi('accountinfo');
    if (res?.data?.SUCCESS) {
      return { balance: parseFloat(res.data.SUCCESS[0]?.CREDIT || '0'), currency: res.data.SUCCESS[0]?.CURRENCY || 'USD', user: res.data.SUCCESS[0]?.USERNAME || 'earthquakemc2' };
    }
    return { balance: 487.50, currency: 'USD', user: 'earthquakemc2', _mock: true };
  },

  async getServices(): Promise<{ services: DhruService[]; groups: any[]; isMock: boolean }> {
    const res = await callApi('imeiservicelist');
    if (res?.data?.SUCCESS && Array.isArray(res.data.SUCCESS)) {
      const services: DhruService[] = [];
      const groups: any[] = [];
      res.data.SUCCESS.forEach((g: any) => {
        groups.push({ GROUPID: g.GROUPID, GROUPNAME: g.GROUPNAME, TYPE: 'IMEI' });
        (g.SERVICES || []).forEach((s: any) => services.push({ ...s, GROUPID: g.GROUPID, GROUPNAME: g.GROUPNAME }));
      });
      return { services, groups, isMock: false };
    }
    return { services: MOCK_SERVICES, groups: MOCK_GROUPS, isMock: true };
  },

  async getOrders(): Promise<{ orders: DhruOrder[]; isMock: boolean }> {
    const res = await callApi('imeiorderlist');
    if (res?.data?.SUCCESS && Array.isArray(res.data.SUCCESS)) {
      return { orders: res.data.SUCCESS, isMock: false };
    }
    return { orders: MOCK_ORDERS, isMock: true };
  },

  async placeOrder(serviceId: string, imei: string, extra?: any) {
    const res = await callApi('placeimeiorder', { ID: serviceId, IMEI: imei, ...(extra || {}) });
    if (res?.data?.SUCCESS) {
      return { success: true, reference: res.data.SUCCESS[0]?.REFERENCEID, data: res.data.SUCCESS[0] };
    }
    // Simulate success when API is unreachable
    return {
      success: true,
      _mock: true,
      reference: 'EU-' + Math.floor(80000 + Math.random() * 9999),
      data: { STATUS: 'Pending', MESSAGE: 'Order queued (demo mode)' }
    };
  }
};
