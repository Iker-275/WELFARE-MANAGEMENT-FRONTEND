import type {
    TemplateScalar,
    TemplateChannel,
} from "./NotificationTemplateType";

export type NotificationTemplateSelectionMode =
    | "LATEST_PUBLISHED"
    | "FIXED_VERSION";

export type NotificationTemplateSelection =
    | {
        templateId: string;
        selection: "LATEST_PUBLISHED";
    }
    | {
        templateId: string;
        selection: "FIXED_VERSION";
        templateVersionId: string;
    };

export interface NotificationTemplateContent {
    contentMode: "TEMPLATE";

    template: NotificationTemplateSelection;

    templateVariables: Record<string, TemplateScalar>;

    channels: TemplateChannel[];
}