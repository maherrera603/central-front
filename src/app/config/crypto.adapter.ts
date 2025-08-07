import { SHA256, AES, enc } from "crypto-js";

export class CryptoAdapter {

  public static hashKey( key: string ): string{
    return SHA256( key ).toString();
  }

  public static hashContent( content: string ): string {
    return AES.encrypt(content, "hola mundo").toString();
  }

  public static decryptContent<T = any>( content: string ): T  {
    const decrypt = AES.decrypt(content.trim(), "hola mundo").toString( enc.Utf8 );
    return JSON.parse(decrypt) as T;
  }
}
