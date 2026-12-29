export type EventDetails = {
 feeNpr: number | null;
 qrImage?: string;
 routeMapImage?: string;
 routeFileUrl?: string;
 bibCollection: string | null;
 inclusions: string[];
};
export const eventDetails: Record<string,EventDetails> = {
 "muladhar-chakra": {feeNpr:null,bibCollection:null,inclusions:[]},
 "valentines-run": {feeNpr:null,bibCollection:null,inclusions:[]}
};
