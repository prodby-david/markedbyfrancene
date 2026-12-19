import type {
  UpsertAddonPayload,
  UpsertServicePayload,
} from '../../../shared/types/admin.types';
import type {
  Service,
  ServiceAddon,
} from '../../../shared/types/catalog.types';

export interface ServiceCatalogItemProps {
  service: Service;
  index: number;
  totalCount: number;
  isExpanded: boolean;
  isMutating: boolean;
  onToggleExpand: () => void;
  onReorder: (direction: 'up' | 'down') => void;
  onEditService: () => void;
  onToggleServiceActive: () => void;
  onDeleteService: () => void;
  onAddAddon: () => void;
  onEditAddon: (addon: ServiceAddon) => void;
  onToggleAddonActive: (addonId: string) => void;
  onDeleteAddon: (addonId: string) => void;
}

export interface ServiceAddonRowProps {
  addon: ServiceAddon;
  isMutating: boolean;
  onEditAddon: (addon: ServiceAddon) => void;
  onToggleAddonActive: (addonId: string) => void;
  onDeleteAddon: (addonId: string) => void;
}

export interface ServiceAddonsPanelProps {
  addons: ServiceAddon[];
  isExpanded: boolean;
  isMutating: boolean;
  onToggleExpand: () => void;
  onAddAddon: () => void;
  onEditAddon: (addon: ServiceAddon) => void;
  onToggleAddonActive: (addonId: string) => void;
  onDeleteAddon: (addonId: string) => void;
}

export interface ServiceEditorModalProps {
  isOpen: boolean;
  initialService: Service | null;
  isSaving: boolean;
  onClose: () => void;
  onSubmit: (payload: UpsertServicePayload, serviceId?: string) => Promise<void>;
}

export interface ServiceEditorBodyProps extends ServiceEditorModalProps {
  formId: string;
}

export interface AddonEditorModalProps {
  isOpen: boolean;
  services: Service[];
  initialAddon: ServiceAddon | null;
  defaultServiceId: string | null;
  isSaving: boolean;
  onClose: () => void;
  onSubmit: (payload: UpsertAddonPayload, addonId?: string) => Promise<void>;
}

export interface AddonEditorBodyProps extends AddonEditorModalProps {
  formId: string;
}
