import type { CSS4Color } from "@siteimprove/alfa-css";
import type { Node } from "@siteimprove/alfa-dom";
import type { Option } from "@siteimprove/alfa-option";

import * as act from "@siteimprove/alfa-act";

/**
 * @public
 */
export namespace Question {
  /**
   * Maps the `type` parameter of questions to the expected type of the answer.
   */
  interface Type {
    boolean: boolean;
    node: Option<Node>;
    "node[]": Iterable<Node>;
    "color[]": Iterable<CSS4Color>;
    string: string;
  }

  type TypeName<U extends Uri> = Data[U]["type"];
  type Typeof<U extends Uri> = Type[TypeName<U>];

  /**
   * @public
   * Maps the `uri` parameter of questions to their `type` parameter and the
   * expected type of answers.
   */
  export type Metadata = {
    [U in Uri]: [TypeName<U>, Typeof<U>];
  };

  // Since Data is declared `as const`, `typeof Data` is a readonly type with the
  // actual keys as string literal types (rather than the generic string).
  // The intersection with the generic Record ensures that if Data is not
  // correctly filled, Question.of won't properly type.
  type Data = typeof Data &
    Record<
      Uri,
      {
        readonly type: keyof Type;
        readonly message: string;
      }
    >;

  // The list of all registered URIs.
  // It is needed to have it as a separate type to break circularity in building
  // the type Data; but it shouldn't be exported and `keyof Metadata` should be
  // preferred, to keep `Metadata` as the only source of question knowledge.
  type Uri = keyof typeof Data;

  export function of<S, U extends Uri = Uri>(
    uri: U,
    subject: S,
    message?: string,
    options?: act.Question.Options<Typeof<U>>,
  ): act.Question<TypeName<U>, S, S, Typeof<U>, Typeof<U>, U>;

  export function of<S, C, U extends Uri = Uri>(
    uri: U,
    subject: S,
    context: C,
    message?: string,
    options?: act.Question.Options<Typeof<U>>,
  ): act.Question<TypeName<U>, S, C, Typeof<U>, Typeof<U>, U>;

  export function of<S, U extends Uri = Uri>(
    uri: U,
    subject: S,
    contextOrMessage?: S | string,
    messageOrOptions?: string | act.Question.Options<Typeof<U>>,
    options: act.Question.Options<Typeof<U>> = {},
  ): act.Question<TypeName<U>, S, S, Typeof<U>, Typeof<U>, U> {
    let context: S = subject;
    let message: string;

    if (
      // We assume that no context will be a string.
      // Since contexts are guaranteed to be test targets, this is OK. They are
      // more likely to be text nodes that the actual text in it.
      typeof contextOrMessage === "string"
    ) {
      // We have message + options
      message = contextOrMessage ?? Data[uri].message;
      // Type is ensured by overloads
      options = messageOrOptions as act.Question.Options<Typeof<U>>;
    } else {
      // We have context + message + options
      context = contextOrMessage ?? subject;
      // Type is ensured by overloads
      message = (messageOrOptions as string) ?? Data[uri].message;
    }

    return act.Question.of(
      Data[uri].type,
      uri,
      message,
      subject,
      context,
      options,
    );
  }

  const Data = {
    // R15, R41, R81
    "reference-equivalent-resources": {
      type: "boolean",
      message: `Do the [links/iframe] [resolve to/reference] equivalent resources?`,
    },
    // media rules (R27 [R22, R31], R30 [R23, R29], R35 [R26, R32, R33, R34],
    //              R37 [R25, R31, R36], R38 [R24, R25, R31, R36], R50 [R48, R49])
    "has-audio": {
      // Also used in R50 [R48, R49]
      type: "boolean",
      message: `Does the \`<video>\` element have audio?`,
    },
    "has-audio-track": {
      type: "boolean",
      message: `Does the \`<video>\` element have an audio track that describes its visual information?`,
    },
    "has-captions": {
      type: "boolean",
      message: `Does the \`<video>\` element have captions that describe the content of the video?`,
    },
    "has-description": {
      type: "boolean",
      message: `Is the visual information of the [audio/video] available through its audio or a separate audio description track?`,
    },
    "is-audio-streaming": {
      type: "boolean",
      message: `Is the \`<audio>\` element streaming?`,
    },
    "is-playing": {
      type: "boolean",
      message: `Is the \`<audio>\` element currently playing?`,
    },
    "is-video-streaming": {
      type: "boolean",
      message: `Is the \`<video>\` element streaming?`,
    },
    label: {
      type: "node",
      message: `Where is the text that labels the [audio/video] element as a video alternative?`,
    },
    "play-button": {
      type: "node",
      message: `Where is the button that controls playback of the \`<audio>\` element?`,
    },
    "text-alternative": {
      type: "node",
      message: `Where is the text alternative of the [audio/video] element?`,
    },
    "track-describes-video": {
      type: "boolean",
      message: `Does at least 1 track describe the visual information of the \`<video>\` element, either in the language of the \`<video>\` element or the language of the page?`,
    },
    transcript: {
      type: "node",
      message: `Where is the transcript that describes the content of the [audio/video] element?`,
    },
    "transcript-link": {
      type: "node",
      message: `Where is the link pointing to the transcript that describes the content of the [audio/video] element?`,
    },
    // R39
    "name-describes-purpose": {
      type: "boolean",
      message: `Does the accessible name of the \`<(target.name]>\` element describe its purpose?`,
    },
    // R50 [R48, R49]
    "audio-control-mechanism": {
      type: "node",
      message: `Where is the mechanism that can pause or stop the audio of the \`<[target.name]>\` element?`,
    },
    "is-above-duration-threshold": {
      type: "boolean",
      message: `Does the \`<[element.name]>\` element have a duration of more than 3 seconds?`,
    },
    "is-below-audio-duration-threshold": {
      type: "boolean",
      message: `Does the \`<[target.name]>\` element have a total audio duration of less than 3 seconds?`,
    },
    // R55
    "is-content-equivalent": {
      type: "boolean",
      message: `Do these [role] landmarks have the same or equivalent content?`,
    },
    // R65
    "has-focus-indicator": {
      type: "boolean",
      message: `Does the element have a visible focus indicator?`,
    },
    // R66, R69
    "background-colors": {
      type: "color[]",
      message: "What are the background colors of the text node?",
    },
    "foreground-colors": {
      type: "color[]",
      message: "What are the foreground colors of the text node?",
    },
    "ignored-interposed-elements": {
      type: "node[]",
      message: "Which of these interposed descendants should be ignored?",
    },
    // R87
    "first-tabbable-is-internal-link": {
      type: "boolean",
      message: `Is the first tabbable element of the document an internal link?`,
    },
    "first-tabbable-is-visible": {
      type: "boolean",
      message: `Is the first tabbable element of the document visible if it's focused?`,
    },
    "first-tabbable-reference": {
      type: "node",
      message: `Where in the document does the first tabbable element point?`,
    },
    "first-tabbable-reference-is-main": {
      type: "boolean",
      message: `Does the first tabbable element of the document point to the main content?`,
    },
    // R82 (experimental)
    "error-indicators": {
      type: "node[]",
      message: `Where are (all) the error indicators, if any, for the form field?`,
    },
    "error-indicator-describing-resolution": {
      type: "node",
      message: `Which of these error indicators describes, in text, the cause of the error or how to resolve it?`,
    },
    "error-indicator-identifying-form-field": {
      type: "node",
      message:
        "Which of these error indicators identifies, in text, the form field it relates to?",
    },
    // ER87 (experimental)
    "internal-reference": {
      type: "node",
      message: `Where in the document does this element point?`,
    },
    "is-start-of-main": {
      type: "boolean",
      message: `Is this element at the start of the main content of the document?`,
    },
    "is-visible-when-focused": {
      type: "boolean",
      message: `Is this element visible when it's focused?`,
    },
    // R98, R101 (experimental)
    "main-landmark-elements": {
      type: "node[]",
      message: "Where are the main landmark elements of the page?",
    },
    "has-repeated-content-before-main": {
      type: "boolean",
      message: "Does the page have repeated content before its main content?",
    },
    // R109 (experimental)
    "document-language": {
      type: "string",
      message: "What is the main language of the document?",
    },
    // R114 (experimental)
    "is-title-descriptive": {
      type: "boolean",
      message: "Does this title describe the content of the document?",
    },
    // R115 (experimental)
    "is-heading-descriptive": {
      type: "boolean",
      message: "Does this heading describe the following content?",
    },
    // R117 (experimental)
    "is-image-accessible-name-descriptive": {
      type: "boolean",
      message:
        "Does the accessible name of this element present the same information as the image?",
    },
    // R118 (experimental)
    "does-image-contain-human-language-text": {
      type: "boolean",
      message:
        "Does the image contain visible text that expresses something in a human language?",
    },
    "is-image-text-decorative": {
      type: "boolean",
      message: "Is the image with text purely decorative?",
    },
    "is-image-text-incidental": {
      type: "boolean",
      message: "Is the text an insignificant part of the image?",
    },
    "is-image-text-essential": {
      type: "boolean",
      message:
        "Is the presentation of the text in the image essential (for example, a logo)?",
    },
    "is-image-text-redundant": {
      type: "boolean",
      message:
        "Is the same information also available as regular text in the same page?",
    },
    // R123 (experimental)
    "does-video-require-pause-stop-hide": {
      type: "boolean",
      message:
        "Does this video start moving on its own and keep moving for more than five seconds alongside other content? Count time spent looping. Answer no if the motion is essential to the activity.",
    },
    "video-pause-control": {
      type: "node",
      message:
        "Select a control that pauses, stops, or hides this video. Test it with the keyboard. A paused video must stay paused while you use the rest of the page. Choose none if no method works. If a method works but has no control to select, leave this unanswered.",
    },
  } as const;
}
