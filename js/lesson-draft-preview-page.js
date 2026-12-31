/* Browser entry point for the local lesson draft preview. */
(function(root){
  "use strict";
  if(!root.document||!root.HiwarLessonDraftPreview)return;
  root.HiwarLessonDraftPreview.mount(
    root.document,
    root.localStorage,
    root.HiwarLessonAuthoring,
    root.HiwarExercises,
    root.HiwarExerciseUI
  );
})(typeof window!=="undefined"?window:globalThis);
