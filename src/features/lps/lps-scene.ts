/**
 * @file Minimal Three.js scene that shows the anchors of a local positioning
 * system in a wireframe view of the local space.
 */

import {
  Box3,
  Box3Helper,
  Color,
  ConeGeometry,
  GridHelper,
  Group,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  Quaternion,
  Scene,
  SphereGeometry,
  Vector3,
  WebGLRenderer,
} from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js';
import { LineSegments2 } from 'three/examples/jsm/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/examples/jsm/lines/LineSegmentsGeometry.js';
import {
  CSS2DObject,
  CSS2DRenderer,
} from 'three/examples/jsm/renderers/CSS2DRenderer.js';

import { colorForStatus, Status } from '@skybrush/app-theme-mui';

import type { Anchor } from './types';

/** Size of the local space to show when the anchors are not known yet. */
const DEFAULT_SPACE = new Box3(new Vector3(-2, -2, 0), new Vector3(2, 2, 2.5));

/** Direction of the camera from the center of the local space. */
const CAMERA_DIRECTION = new Vector3(1.2, -1.6, 1).normalize();

const GRID_SIZE = 20;

/** Width of the coordinate axis lines, in CSS pixels. */
const AXIS_LINE_WIDTH = 3;

type LPSSceneOptions = {
  dark: boolean;
};

/**
 * Three.js scene with orbit-style navigation that shows the anchors of a
 * local positioning system. The Z axis points upwards, following the
 * conventions of the LPS frame.
 *
 * Anchors with a known attitude are drawn as cones that point towards the
 * front of the anchor. Anchors without attitude information are drawn as
 * dots.
 */
export class LPSScene {
  private readonly anchorGroup = new Group();
  private readonly axesGeometry = new LineSegmentsGeometry()
    .setPositions([0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1])
    .setColors([1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1]);
  private readonly axesMaterial = new LineMaterial({
    linewidth: AXIS_LINE_WIDTH,
    vertexColors: true,
  });
  private readonly boundingBox = new Box3();
  private readonly boundingBoxHelper: Box3Helper;
  private readonly camera: PerspectiveCamera;
  private readonly container: HTMLElement;
  private readonly controls: OrbitControls;
  private readonly dark: boolean;
  private readonly labelRenderer = new CSS2DRenderer();
  private readonly renderer: WebGLRenderer;
  private readonly resizeObserver: ResizeObserver;
  private readonly scene = new Scene();

  private readonly coneGeometry = new ConeGeometry(0.06, 0.2, 16).rotateZ(
    -Math.PI / 2
  );
  private readonly sphereGeometry = new SphereGeometry(0.05, 16, 12);
  private readonly activeMaterial = new MeshBasicMaterial({
    color: colorForStatus(Status.SUCCESS),
  });
  private readonly inactiveMaterial = new MeshBasicMaterial({
    color: colorForStatus(Status.OFF),
  });

  private hasFittedView = false;

  constructor(container: HTMLElement, { dark }: LPSSceneOptions) {
    this.container = container;
    this.dark = dark;

    this.renderer = new WebGLRenderer({ antialias: true });
    this.renderer.setPixelRatio(window.devicePixelRatio);
    container.append(this.renderer.domElement);

    // The labels of the anchors are HTML elements in an overlay on top of the
    // canvas. The overlay must not capture the events of the orbit controls.
    const { style } = this.labelRenderer.domElement;
    style.position = 'absolute';
    style.top = '0';
    style.left = '0';
    style.pointerEvents = 'none';
    container.append(this.labelRenderer.domElement);

    this.camera = new PerspectiveCamera(50, 1, 0.01, 1000);
    this.camera.up.set(0, 0, 1);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.addEventListener('change', this.render);

    this.scene.background = new Color(dark ? '#202020' : '#f0f0f0');

    // GridHelper lies in the XZ plane by default; rotate it into XY
    const grid = new GridHelper(
      GRID_SIZE,
      GRID_SIZE,
      dark ? '#606060' : '#a0a0a0',
      dark ? '#383838' : '#d0d0d0'
    );
    grid.rotateX(Math.PI / 2);

    this.boundingBoxHelper = new Box3Helper(
      this.boundingBox,
      dark ? '#909090' : '#606060'
    );

    // WebGL ignores the line width of regular lines on most platforms, so
    // the axes are drawn as fat lines instead of an AxesHelper
    const axes = new LineSegments2(this.axesGeometry, this.axesMaterial);

    this.scene.add(grid, axes, this.boundingBoxHelper);
    this.scene.add(this.anchorGroup);

    this.resizeObserver = new ResizeObserver(this.updateSize);
    this.resizeObserver.observe(container);

    this.setAnchors([]);
  }

  /**
   * Releases all the resources held by the scene and removes the canvas from
   * the container.
   */
  dispose(): void {
    this.resizeObserver.disconnect();
    this.controls.removeEventListener('change', this.render);
    this.controls.dispose();
    this.axesGeometry.dispose();
    this.axesMaterial.dispose();
    this.coneGeometry.dispose();
    this.sphereGeometry.dispose();
    this.activeMaterial.dispose();
    this.inactiveMaterial.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
    this.labelRenderer.domElement.remove();
  }

  /**
   * Moves the camera to show the whole local space. If no anchor positions
   * are known yet, the camera moves again when the first positions arrive.
   */
  resetView(): void {
    this.hasFittedView = false;
    this.fitViewIfNeeded();
    this.render();
  }

  /**
   * Replaces the anchors shown in the scene.
   */
  setAnchors(anchors: Anchor[]): void {
    this.anchorGroup.clear();
    this.boundingBox.makeEmpty();

    for (const { active, attitude, id, position } of anchors) {
      if (!position) {
        continue;
      }

      const mesh = new Mesh(
        attitude ? this.coneGeometry : this.sphereGeometry,
        active ? this.activeMaterial : this.inactiveMaterial
      );
      mesh.position.fromArray(position);
      if (attitude) {
        const [w, x, y, z] = attitude;
        mesh.quaternion.copy(new Quaternion(x, y, z, w));
      }

      // The label is not a child of the mesh. It would rotate with the
      // attitude of the anchor otherwise, and removing the mesh would not
      // remove the HTML element of the label.
      const label = this.createLabel(id);
      label.position.copy(mesh.position);

      this.anchorGroup.add(mesh, label);
      this.boundingBox.expandByPoint(mesh.position);
    }

    // Ensure that the ground is always in the bounding box
    if (!this.boundingBox.isEmpty()) {
      const { min: minPoint } = this.boundingBox;
      if (minPoint.z > 0) {
        this.boundingBox.expandByPoint(new Vector3(minPoint.x, minPoint.y, 0));
      }
    }

    this.boundingBoxHelper.visible = !this.boundingBox.isEmpty();
    this.fitViewIfNeeded();
    this.render();
  }

  private createLabel(text: string): CSS2DObject {
    const element = document.createElement('div');
    element.textContent = text;

    const { style } = element;
    style.color = this.dark ? '#ffffff' : '#000000';
    style.fontSize = '12px';
    style.padding = '0 0 4px 8px';

    // Place the lower left corner of the label at the anchor
    const label = new CSS2DObject(element);
    label.center.set(0, 0);
    return label;
  }

  private fitViewIfNeeded(): void {
    if (this.hasFittedView) {
      return;
    }

    const space = this.boundingBox.isEmpty() ? DEFAULT_SPACE : this.boundingBox;
    const center = space.getCenter(new Vector3());
    const radius = Math.max(space.getSize(new Vector3()).length() / 2, 1);

    this.controls.target.copy(center);
    this.camera.position
      .copy(CAMERA_DIRECTION)
      .multiplyScalar(radius * 2.5)
      .add(center);
    this.controls.update();

    this.hasFittedView = !this.boundingBox.isEmpty();
  }

  private readonly render = (): void => {
    this.renderer.render(this.scene, this.camera);
    this.labelRenderer.render(this.scene, this.camera);
  };

  private readonly updateSize = (): void => {
    const { clientHeight, clientWidth } = this.container;
    if (clientWidth <= 0 || clientHeight <= 0) {
      return;
    }

    this.renderer.setSize(clientWidth, clientHeight);
    this.labelRenderer.setSize(clientWidth, clientHeight);
    this.axesMaterial.resolution.set(clientWidth, clientHeight);
    this.camera.aspect = clientWidth / clientHeight;
    this.camera.updateProjectionMatrix();
    this.render();
  };
}
