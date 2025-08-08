export {};

declare global {
  interface Window {
    puter: {
      ai: {
        chat: (props) => Promise<any>;
      };
      print: (response: any) => void;
    };
  }
}
