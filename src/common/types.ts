// common/types.ts
export interface JourneyInterface {
    device: {
        manufacturer: string;
        model: string;
    };
    dialog: {
        simple: (options: { title: string; message: string }) => void;
    };
}

export interface BroadcastInterface {
    getCapabilities: () => Promise<{ supported: boolean }>;
    deregisterAll: () => Promise<void>;
    register: (target: any, callback: (data: any) => void) => Promise<void>;
    trigger: (target: any, options: any) => Promise<void>;
}

export interface ZADriversLicenseInterface {
    decode: (licenseData: string) => object;
}

export interface ScanCallback {
    (data: any): Promise<void>;
}