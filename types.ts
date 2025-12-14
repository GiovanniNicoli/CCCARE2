export interface ParentCommStrategies {
    [key: string]: boolean;
}

export interface Classification {
    communicationMode: string;
    vocalizationType: string;
    isInadequate: boolean;
    childProvidesNewInfo: boolean;
    usesOnlyAuditoryChannel: boolean;
    isEyeContactAdequate: boolean;
    sharedAttention: string;
    childUnderstandsSemantic: string;
    parentCommunication: ParentCommStrategies;
}

export interface Turn {
    id: number;
    timestamp: number;
    // Form fields
    parentAction1: string;
    parentAction2: string;
    parentSpeech1: string;
    parentSpeech2: string;
    childSpeech1: string;
    childSpeech2: string;
    childAction1: string;
    childAction2: string;
    focusAttentivoNuovo: boolean;
    focusComune: boolean;
    focusNonComune: boolean;
    eyeContact: 'yes' | 'no';
    eyeContactAdequacy: 'adequate' | 'inadequate';
    parentIntrusion: boolean;
    overlapping: boolean;
    turnInadequate: boolean;
    missedTurn: boolean;
    newInformation: boolean;
    auditoryOnly: boolean;
    referentState: 'none' | 'taken' | 'not_taken';
    // Classification
    classification: Classification | null;
}

export interface Statistics {
    communicativeMode: string;
    commModePercent: number;
    predominantVocalization: string;
    ttCons: number;
    ttAd: number;
    aut: number;
    in: number;
    ecPres: number;
    ecAd: number;
    ecDep: number;
    ja: number;
    cei: number;
    parentalStyle: {
        percentages: {
            TUTORIAL: number;
            DIDACTIC: number;
            DIRECTIVE: number;
            CONVERSATIONAL: number;
            ASYNCHRONOUS: number;
        };
        predominantStyle: string;
    };
}

export interface SessionData {
    videoFilename: string;
    analysisDate: string;
    turns: Turn[];
}

// Global declaration for CDN libraries
declare global {
    interface Window {
        jspdf: any;
        html2canvas: any;
    }
}
