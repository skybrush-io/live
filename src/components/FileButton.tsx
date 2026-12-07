import Button, { type ButtonProps } from '@mui/material/Button';
import clsx from 'clsx';
import type React from 'react';
import { useCallback, useState } from 'react';

import { makeStyles } from '@skybrush/app-theme-mui';

const useStyles = makeStyles((theme) => ({
  dragHover: { background: theme.palette.action.hover },
}));

type FileSelectionSource = { files?: FileList | null };

type FileButtonBaseProps = Omit<
  ButtonProps,
  'children' | 'component' | 'ref'
> & {
  ref?: React.Ref<HTMLLabelElement>;
  children?: React.ReactNode;
  component?: React.ElementType;
  componentProps?: Record<string, unknown>;
  filter?: string[];
};

type SingleFileButtonProps = FileButtonBaseProps & {
  multiple?: false;
  accepts?: (file: File) => boolean;
  onSelected?: (file: File) => void | Promise<void>;
  onSelectionFailed?: (file: File) => void | Promise<void>;
};

type MultipleFileButtonProps = FileButtonBaseProps & {
  multiple: true;
  accepts?: (files: File[]) => boolean;
  onSelected?: (files: File[]) => void | Promise<void>;
  onSelectionFailed?: (files: File[]) => void | Promise<void>;
};

type FileButtonProps = SingleFileButtonProps | MultipleFileButtonProps;

/**
 * Returns whether the given drag event carries files from the operating
 * system.
 */
const isFileDragEvent = (event: React.DragEvent): boolean =>
  event.dataTransfer.types.includes('Files');

/**
 * Button that triggers a file upload dialog when clicked.
 * Also supports selection through drag & drop operations.
 */
const FileButton = ({
  ref = null,
  accepts: acceptsProp,
  children,
  className,
  component: Component = Button,
  componentProps,
  filter,
  multiple,
  onSelected: onSelectedProp,
  onSelectionFailed: onSelectionFailedProp,
  ...rest
}: FileButtonProps) => {
  const classes = useStyles();

  // This state variable will be used to force-clear the file input when the
  // user selects a file, then attempts to select it again later. If we did not
  // do this, the second selection would not succeed because no change event
  // would be fired.
  const [generation, setGeneration] = useState(0);

  // Number of nested elements that the dragged files are currently over. The
  // `dragenter` and `dragleave` events are fired for the child elements as
  // well; the button is hovered while the counter is positive.
  const [dragDepth, setDragDepth] = useState(0);

  // Normalize the union callbacks to a single internal signature. The casts
  // are safe because `multiple` determines which variant the caller supplied.
  const accepts = acceptsProp as
    ((fileOrFiles: File | File[]) => boolean) | undefined;
  const onSelected = onSelectedProp as
    ((fileOrFiles: File | File[]) => void | Promise<void>) | undefined;
  const onSelectionFailed = onSelectionFailedProp as
    ((fileOrFiles: File | File[]) => void | Promise<void>) | undefined;

  const onHandleSelection = useCallback(
    (sel: FileSelectionSource | null) => {
      const files = sel?.files;
      if (!files || files.length === 0) {
        return;
      }

      const fileOrFiles = multiple ? Array.from(files) : files[0];
      if (fileOrFiles) {
        const action =
          !accepts || accepts(fileOrFiles) ? onSelected : onSelectionFailed;
        void action?.(fileOrFiles);
      }

      setGeneration((value) => value + 1);
    },
    [accepts, multiple, onSelected, onSelectionFailed]
  );

  const onDragEnter = (event: React.DragEvent) => {
    if (isFileDragEvent(event)) {
      event.preventDefault();
      setDragDepth((value) => value + 1);
    }
  };

  const onDragOver = (event: React.DragEvent) => {
    if (isFileDragEvent(event)) {
      // Needed to allow dropping on the button
      event.preventDefault();
      event.dataTransfer.dropEffect = 'copy';
    }
  };

  const onDragLeave = (event: React.DragEvent) => {
    if (isFileDragEvent(event)) {
      setDragDepth((value) => Math.max(0, value - 1));
    }
  };

  const onDrop = (event: React.DragEvent) => {
    if (isFileDragEvent(event)) {
      event.preventDefault();
      setDragDepth(0);
      onHandleSelection(event.dataTransfer);
    }
  };

  return (
    <Component
      ref={ref}
      className={clsx(className, dragDepth > 0 && classes.dragHover)}
      component='label'
      onDragEnter={onDragEnter}
      onDragLeave={onDragLeave}
      onDragOver={onDragOver}
      onDrop={onDrop}
      {...componentProps}
      {...rest}
    >
      <input
        key={generation}
        hidden
        type='file'
        accept={filter?.join(',')}
        multiple={multiple}
        onChange={(event) => onHandleSelection(event.target)}
      />
      {children}
    </Component>
  );
};

export default FileButton;
