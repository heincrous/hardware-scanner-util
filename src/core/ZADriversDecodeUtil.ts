// barcode.ts
import NodeRSA from 'node-rsa';
import { RSA_KEYS } from '../common/rsaKeys';
import { ZADecodedData, ZADriversBarcodeData } from '../common/types';

const NUMBER_OF_128_BLOCKS = 5;

export class ZADriversBarcodeProcessor {

	// public static process(data: Buffer): ZADecodedData {
	// 	try {
	// 		const {version, blocks} = this.parseZADriversBarcodeBuffer(data);
	// 		const decryptedBlocks = blocks.map((block, index) => {
	// 				const blockSize = index < NUMBER_OF_128_BLOCKS ? 128 : 74; // First 5 is 128 and last one 74
	// 				// return this.decryptBlock(block, version, blockSize);
	// 			}
	// 		);

	// 		// return this.parseDecryptedData(decryptedBlocks);
	// 	} catch (error) {
	// 		throw new Error(`Failed to process barcode: ${error.message}`);
	// 	}
	// }

	/**
	 * Parse the encrypted ZA Drivers license PDF417 barcode.
	 * You get 720 bytes of data structured as follows:
	 * - First 4 Bytes: Indicate the version of the barcode.
	 * - Next 2 Bytes: Padding or reserved bytes, always zero (00 00).
	 * - Remaining 714 Bytes: Divided into 6 blocks:
	 *   - Block 1: 128 bytes
	 *   - Block 2: 128 bytes
	 *   - Block 3: 128 bytes
	 *   - Block 4: 128 bytes
	 *   - Block 5: 128 bytes
	 *   - Block 6: 74 bytes
	 *
	 * @param {Buffer} data - The buffer containing the scanned barcode data.
	 * @returns {ZADriversBarcodeData} - An object containing the version and an array of data blocks.
	 * @throws {Error} - Throws an error if the version is unsupported or if the padding bytes are not as expected.
	 */
	public static parseZADriversBarcodeBuffer(data: Buffer): ZADriversBarcodeData {
		if (data.length !== 720) {
			throw new Error('Invalid data length. Expected 720 bytes.');
		}

		// Read the version bytes
		const versionHex = data.subarray(0, 4).toString('hex');
		console.log(`Version Bytes: ${versionHex}`);

		// Determine the version based on the version bytes
		const version = versionHex === '01e10245' ? 1 : (versionHex === '019b0945' ? 2 : null);
		if (version === null) {
			throw new Error('Unsupported version');
		}
		console.log(`Version: ${version}`);

		// Read and verify the padding bytes (next 2 bytes)
		const paddingBytes = data.subarray(4, 6).toString('hex');
		if (paddingBytes !== '0000') {
			throw new Error('Invalid padding bytes. Expected 0000.');
		}
		console.log(`Padding Bytes: ${paddingBytes}`);

		// Define the block sizes
		const blockSizes = [128, 128, 128, 128, 128, 74];

		// Initialize offset and read blocks
		let offset = 6; // Skip the version and the next two zero bytes
		const blocks = blockSizes.map((size) => {
			const block = data.subarray(offset, offset + size).toString('base64');
			offset += size;
			return block;
		});

		return { version, blocks };
	}

	// public static decryptBlock(block: string, version: number, blockSize: number): string {
	// 	const key = blockSize === 128 ? RSA_KEYS[version].block128 : RSA_KEYS[version].block74;
	// 	const publicKey = forge.pki.publicKeyFromPem(key);
	// 	const encryptedBytes = forge.util.decode64(block);
	// 	const decrypted = publicKey.decrypt(encryptedBytes, 'RSA-OAEP'); // Corrected to use decrypt
	// 	return forge.util.bytesToHex(decrypted);
	// }

	// private static parseDecryptedData(blocks: string[]): ZADecodedData {
	// 	// Implement the parsing logic based on the provided specifications
	// 	const header = blocks[0].slice(10); // Skip the first 10 bytes
	// 	const stringsSection = this.parseStringsSection(header);
	// 	const binarySection = this.parseBinarySection(blocks[1]);
	// 	const imageSection = this.parseImageSection(blocks.slice(2, 6).join(''));

	// 	return {
	// 		idNumber: stringsSection[14],
	// 		idNumberType: binarySection.idNumberType,
	// 		idCountryOfIssue: stringsSection[7],
	// 		surname: stringsSection[4],
	// 		gender: binarySection.gender,
	// 		initials: stringsSection[5],
	// 		birthDate: binarySection.birthDate,
	// 		driverRestrictions: binarySection.driverRestrictions,
	// 		licenseCountryOfIssue: stringsSection[8],
	// 		licenseIssueNumber: binarySection.licenseIssueNumber,
	// 		licenseNumber: stringsSection[13],
	// 		licenseValidityStart: binarySection.licenseValidityStart,
	// 		licenseValidityExpiry: binarySection.licenseValidityExpiry,
	// 		professionalDrivingPermitExpiry: binarySection.professionalDrivingPermitExpiry,
	// 		professionalDrivingPermitCodes: this.parsePrdpCodes(stringsSection[6]),
	// 		vehicleLicenses: this.parseVehicleLicenses(stringsSection),
	// 		image: imageSection,
	// 	};
	// }

	// private static parseStringsSection(data: string): string[] {
	// 	// Implement the logic to parse the strings section based on the provided delimiters
	// 	// Example parsing logic (this should be adjusted according to the actual spec)
	// 	return data.split('e0').map(str => str.replace(/e1/g, ''));
	// }

	// private static parseBinarySection(data: string): any {
	// 	// Implement the logic to parse the binary section
	// 	// Example parsing logic
	// 	return {
	// 		idNumberType: data.slice(0, 2),
	// 		gender: data.slice(2, 4),
	// 		birthDate: this.parseDate(data.slice(4, 12)),
	// 		licenseValidityStart: this.parseDate(data.slice(12, 20)),
	// 		licenseValidityExpiry: this.parseDate(data.slice(20, 28)),
	// 		professionalDrivingPermitExpiry: data.slice(28, 29) === 'a' ? null : this.parseDate(data.slice(28, 36)),
	// 		licenseIssueNumber: data.slice(36, 38),
	// 		driverRestrictions: data.slice(38, 40),
	// 	};
	// }

	// private static parseImageSection(data: string): string {
	// 	// Parse the image data section
	// 	const imageData = data.match(/57 49 (\d{2} \d{2} .+ )00 00 00 00 00 00 00 00/);
	// 	if (imageData) {
	// 		const imageHex = imageData[1].replace(/\s+/g, '');
	// 		const imageBytes = forge.util.hexToBytes(imageHex);
	// 		return forge.util.encode64(imageBytes);
	// 	}
	// 	return '';
	// }

	// private static parsePrdpCodes(data: string): string[] | null {
	// 	// Implement the logic to parse the PrDP codes
	// 	// Example parsing logic
	// 	return data ? data.split(',') : null;
	// }

	// private static parseVehicleLicenses(data: string[]): any[] {
	// 	// Implement the logic to parse the vehicle licenses
	// 	// Example parsing logic
	// 	return data.slice(0, 3).map((code, index) => ({
	// 		code: code,
	// 		restriction: data[9 + index],
	// 		firstIssueDate: this.parseDate(data[12 + index * 8]),
	// 	}));
	// }

	// private static parseDate(data: string): string {
	// 	// Implement the logic to parse the date from nibbles
	// 	const year = data.slice(0, 4);
	// 	const month = data.slice(4, 6);
	// 	const day = data.slice(6, 8);
	// 	return `${year}-${month}-${day}`;
	// }
}