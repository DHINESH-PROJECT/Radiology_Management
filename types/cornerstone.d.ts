declare module 'cornerstone-core' {
  export interface Image {
    imageId: string
    rows: number
    columns: number
    data?: any
    [key: string]: any
  }

  export interface Viewport {
    scale: number
    rotation: number
    translation: { x: number; y: number }
    voi?: {
      windowWidth: number
      windowCenter: number
    }
    [key: string]: any
  }

  export function enable(element: HTMLElement): void
  export function disable(element: HTMLElement): void
  export function displayImage(element: HTMLElement, image: Image): void
  export function loadImage(imageId: string): Promise<Image>
  export function getViewport(element: HTMLElement): Viewport
  export function setViewport(element: HTMLElement, viewport: Viewport): void
  export function reset(element: HTMLElement): void
  export function resize(element: HTMLElement, forcedReload?: boolean): void
  export function invalidate(element: HTMLElement): void
}

declare module 'cornerstone-wado-image-loader' {
  export const external: {
    cornerstone: any
    dicomParser: any
  }

  export function configure(options: any): void
  export const wadouri: {
    dataSetCacheManager: any
    fileManager: any
  }
}

declare module 'dicom-parser' {
  export function parseDicom(byteArray: Uint8Array, options?: any): any
  export function explicitDataSetToJS(dataSet: any): any
}
