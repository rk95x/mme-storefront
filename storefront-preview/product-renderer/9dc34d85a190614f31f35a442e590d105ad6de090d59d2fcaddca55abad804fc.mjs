import {supportsSelectedFamily} from '/product-renderer/mobile-adaptive-v032/selected-family-scope.mjs';
import {prepareSelectedFamilyCanonical} from './selected-family-preparation.mjs';
import {createSelectedViewerController,drainSelectedPreparation} from './selected-viewer-controller.mjs';
import {usesLockedViewer,openLockedViewer,closeLockedViewer} from './locked-viewer.js';
import {suspendPhotoGraphics} from './photo-session.mjs';
import {suspendCataloguePreparation} from './catalogue-preparation-control.mjs';
import {geometryCall,geometryService} from './browser-stills/renderer/geometry-client.mjs';

// Integrator opt-in only. Static catalogue browsing never calls enter/prepare.
// Do not use concurrently with the former all-product adapter or cinematic work.
export const selectedViewer = createSelectedViewerController({
  supports: usesLockedViewer,
  prepare: async (config, {current,onAdmitted}) => {
    dispatchEvent(new Event('mme-selected-viewer-enter'));
    suspendCataloguePreparation();
    await drainSelectedPreparation(suspendPhotoGraphics, current);
    onAdmitted?.();
    return supportsSelectedFamily(config)?prepareSelectedFamilyCanonical(config,{current}):geometryCall('capsule', config, {priority: -5});
  },
  // The photo drain above completed before canonical preparation. Keep the existing
  // iframe graphics handshake, without importing the catalogue photo/render module.
  open: (config, container, options) => openLockedViewer(config, container, {...options, graphicsAdmission: async () => {}}),
  close: () => closeLockedViewer(),
  release: () => {geometryService.release('Selected viewer closed');if(globalThis.__mmeViewerPreparation?.snapshot().entered3D)dispatchEvent(new Event('mme-selected-viewer-released'));},
  resources: () => ({geometry: geometryService.snapshot(), viewerFrames: document.querySelectorAll('.acceptance-locked-viewer iframe').length, photoJobs: globalThis.__mmePhotoSession?.active || 0})
});
