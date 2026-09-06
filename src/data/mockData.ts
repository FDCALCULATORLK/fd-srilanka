import { Bank, FDProduct } from '../types';

export const mockBanks: Bank[] = [
  {
    id: 'boc',
    name: 'Bank of Ceylon',
    slug: 'bank-of-ceylon',
    logo: 'BOC',
    website: 'https://boc.lk',
    phone: '1975',
    description: 'Explore sample Fixed Deposit options and compare available tenures from Bank of Ceylon.',
  },
  {
    id: 'combank',
    name: 'Commercial Bank of Sri Lanka',
    slug: 'commercial-bank',
    logo: 'COMBANK',
    website: 'https://www.combank.lk',
    phone: '+94 11 2353333',
    description: 'Explore sample Fixed Deposit options and compare available tenures from Commercial Bank.',
  },
  {
    id: 'nsb',
    name: 'National Savings Bank',
    slug: 'national-savings-bank',
    logo: 'NSB',
    website: 'https://www.nsb.lk',
    phone: '+94 11 2 362899',
    description: 'Explore sample Fixed Deposit options and compare available tenures from National Savings Bank.',
  },
  {
    id: 'sampath',
    name: 'Sampath Bank',
    slug: 'sampath-bank',
    logo: 'SAMPATH',
    website: 'https://www.sampath.lk',
    phone: '+94 11 2303050',
    description: 'Explore sample Fixed Deposit options and compare available tenures from Sampath Bank.',
  },
  {
    id: 'hnb',
    name: 'HNB',
    slug: 'hnb',
    logo: 'HNB',
    website: 'https://www.hnb.net',
    phone: '0112462462',
    description: 'Explore sample Fixed Deposit options and compare available tenures from HNB.',
  },
  {
    id: 'peoples',
    name: "People's Bank",
    slug: 'peoples-bank',
    logo: 'PEOPLES',
    website: 'https://www.peoplesbank.lk',
    phone: '1961',
    description: "Explore sample Fixed Deposit options and compare available tenures from People's Bank.",
  },
  {
    id: 'ndb',
    name: 'NDB',
    slug: 'ndb',
    logo: 'NDB',
    website: 'https://www.ndbbank.com',
    phone: '+94 11 244 8888',
    description: 'Explore sample Fixed Deposit options and compare available tenures from NDB.',
  },
  {
    id: 'dfcc',
    name: 'DFCC',
    slug: 'dfcc',
    logo: 'DFCC',
    website: 'https://www.dfcc.lk',
    phone: '+94 11 2350000',
    description: 'Explore sample Fixed Deposit options and compare available tenures from DFCC.',
  },
  {
    id: 'ntb',
    name: 'Nations Trust Bank',
    slug: 'nations-trust-bank',
    logo: 'NTB',
    website: 'https://www.nationstrust.com',
    phone: '+94 11 4 711 411',
    description: 'Explore sample Fixed Deposit options and compare available tenures from Nations Trust Bank.',
  },
  {
    id: 'seylan',
    name: 'Seylan Bank',
    slug: 'seylan-bank',
    logo: 'SEYLAN',
    website: 'https://www.seylan.lk',
    phone: '+94 11 200 88 88',
    description: 'Explore sample Fixed Deposit options and compare available tenures from Seylan Bank.',
  },
];

const generateProductsForBank = (bankId: string, baseRate: number, minDeposit: number): FDProduct[] => {
  const tenures = [3, 6, 12, 18, 24, 36];
  const products: FDProduct[] = [];

  tenures.forEach((tenure) => {
    // Slight increase in rate for longer tenures
    const rateAdjustment = tenure > 12 ? (tenure - 12) * 0.05 : 0;
    
    products.push({
      id: `${bankId}-${tenure}m-at-maturity`,
      bankId,
      productName: `Regular FD - ${tenure} Months`,
      customerType: 'Individual',
      tenure,
      tenureUnit: 'Months',
      interestRate: baseRate + rateAdjustment,
      paymentFrequency: 'At Maturity',
      minimumDeposit: minDeposit,
      effectiveFrom: new Date().toISOString(),
      sourceUrl: '#',
      lastVerified: new Date().toISOString(),
      status: 'Active',
      isDemo: true,
    });
    
    // Monthly option, slightly lower rate
    if (tenure >= 6) {
        products.push({
          id: `${bankId}-${tenure}m-monthly`,
          bankId,
          productName: `Regular FD - ${tenure} Months (Monthly)`,
          customerType: 'Individual',
          tenure,
          tenureUnit: 'Months',
          interestRate: (baseRate + rateAdjustment) - 0.25,
          paymentFrequency: 'Monthly',
          minimumDeposit: minDeposit,
          effectiveFrom: new Date().toISOString(),
          sourceUrl: '#',
          lastVerified: new Date().toISOString(),
          status: 'Active',
          isDemo: true,
        });
    }
  });

  return products;
};

export const mockProducts: FDProduct[] = [
  ...generateProductsForBank('boc', 9.50, 10000),
  ...generateProductsForBank('combank', 9.25, 10000),
  ...generateProductsForBank('nsb', 9.75, 5000),
  ...generateProductsForBank('sampath', 9.10, 25000),
  ...generateProductsForBank('hnb', 9.00, 25000),
  ...generateProductsForBank('peoples', 9.40, 10000),
  ...generateProductsForBank('ndb', 9.20, 50000),
  ...generateProductsForBank('dfcc', 9.30, 10000),
  ...generateProductsForBank('ntb', 9.15, 50000),
  ...generateProductsForBank('seylan', 9.05, 10000),
];

export const getBankById = (id: string) => mockBanks.find((b) => b.id === id);
