export default {
  "testVersion": "6.1.3",
  "senderRelease": "turbo-reporting-6.1.3",
  "guidedCodeSHA256": "86b3e04c774638fd35b8dfa9f5e3d5f1717c1aa67a06e18c26e58d989c4f4df5",
  "viewerBuild": "617e9c4e60bbbb4d1f612733063beb2f53f0bd75504550c69bef8ea74fa657f8",
  "sourceCommit": "76d4f4639fbe9fd00539eb45477ed6c09cb0182c",
  "baseline": "Lovely-wall locked three metals v2 plus owner-approved 1.1832862956515768 degree assembly correction",
  "geometryHash": "A6F014791D428CD4BDB5985AE786231BD7B91DCA69CCFF8F459C283A22387B95",
  "openingSHA256": "b999d366d7a4178582fa248b6806671c32a8135ba75ce24c8f3c9ef620fe845c",
  "visualComparison": "Six 1024x1280 front and rotated captures, all three metals, pixel-identical on remote SwiftShader. Samsung parity/performance pending.",
  "performance": {
    "scope": "Remote SwiftShader software renderer; not Samsung. First cold HTTP cache explicitly cleared, repeat verified cached.",
    "startupDefinition": "Start button through completed changed-camera frame, GPU fence and after-paint; excludes photo and consent waiting",
    "hostedColdInteractiveMs": 10915.900000000023,
    "hostedWarmInteractiveMs": 9221.700000000012,
    "previousHostedColdMs": 16437.3,
    "previousHostedWarmMs": 14870.5,
    "pairedInstrumentedControlMeanMs": 30400.9,
    "pairedInstrumentedCandidateMeanMs": 18810,
    "pairedSamplesPerArm": 2,
    "physicalPhoneSpeedup": null,
    "s24TargetMs": 5000,
    "targetDemonstrated": false,
    "measuredRendererRelease": "6.1.0; renderer files byte-identical in6.1.3"
  },
  "preparedResources": {
    "model": {
      "file": "model.bin.gz",
      "encoding": "identity",
      "byteLength": 8014933,
      "transportBytes": 8014933,
      "transportSHA256": "b725b7952602fa9289075cecf0f5c74dee157edf74d309f34eb38b032f6cd640",
      "packedByteLength": 963376,
      "sha256": "b725b7952602fa9289075cecf0f5c74dee157edf74d309f34eb38b032f6cd640",
      "packedSHA256": "56318cf3a86b590a459300a19278293caed2c401e9072bb2998d5c1cbf93d3bb"
    },
    "canonical": {
      "file": "canonical.bin.gz",
      "encoding": "identity",
      "byteLength": 18084,
      "transportBytes": 18084,
      "transportSHA256": "b0c4f6a267c7860f9c25ddcc7622821799d5cc3f98a2ced32932915325ae9d96",
      "packedByteLength": 7615,
      "sha256": "b0c4f6a267c7860f9c25ddcc7622821799d5cc3f98a2ced32932915325ae9d96",
      "packedSHA256": "1065958909e083ff32210307f3c48911df8fb56e024e9eb7fc30fc427d3ed9da"
    },
    "shadow": {
      "file": "shadow.bin.gz",
      "encoding": "rgb-u32-left-delta-byteplanes-v1",
      "byteLength": 16777216,
      "transportBytes": 12582912,
      "transportSHA256": "188aa663744403c7cd612f6bee1a6c026fe0a745091a38576cc6f0a92f20de97",
      "packedByteLength": 3723934,
      "sha256": "10c3ed87046448db93732bdf43f86677a3c6f7d24a709d34f72a58c31c29f7eb",
      "packedSHA256": "86fda1aff6ce849181acf738f8bedeeea7de0c15398bdd08558918e4b7956e36",
      "chunks": [
        {
          "file": "shadow.bin.gz.part-000.bin",
          "bytes": 2097152,
          "sha256": "fb9cad4cf52d255258543d714aa668403b6e08d73ff6353138de674ef185721d"
        },
        {
          "file": "shadow.bin.gz.part-001.bin",
          "bytes": 1626782,
          "sha256": "d8745c895e65f61cbb44eac086bd4b12aebf8e86e185052e3a1c0b65dd321f25"
        }
      ]
    },
    "pmrem-glossy": {
      "file": "pmrem-glossy.bin.gz",
      "encoding": "rgba-u16-left-delta-byteplanes-v1",
      "byteLength": 25165824,
      "transportBytes": 25165824,
      "transportSHA256": "34bc534bbbce4ddd9ad9c4fc352d3706d0efcaa838734f20ab3d9bd540e284e8",
      "packedByteLength": 8149657,
      "sha256": "8d92d9bd70d0ac6e727e51b4cb6e820481ffa09e452d3cc6706008c526620f50",
      "packedSHA256": "d304274612d23cdecd17c29552a256f64ab8f7a8b9269a242f8bceb139d18e3d",
      "texture": {
        "width": 1536,
        "height": 2048,
        "type": 1016,
        "format": 1023,
        "mapping": 306,
        "minFilter": 1006,
        "magFilter": 1006,
        "wrapS": 1001,
        "wrapT": 1001,
        "colorSpace": "srgb-linear",
        "flipY": false,
        "sha256": "8d92d9bd70d0ac6e727e51b4cb6e820481ffa09e452d3cc6706008c526620f50",
        "bytes": 25165824
      },
      "chunks": [
        {
          "file": "pmrem-glossy.bin.gz.part-000.bin",
          "bytes": 2097152,
          "sha256": "6aa4c655fb62166ac4f29fa327c671a439c4e4b56b89d4614854d42c1207facd"
        },
        {
          "file": "pmrem-glossy.bin.gz.part-001.bin",
          "bytes": 2097152,
          "sha256": "390d6f5cb30c06db2d0e527b5810432c1aad1736fa0c7f27a67a1d75d16a88df"
        },
        {
          "file": "pmrem-glossy.bin.gz.part-002.bin",
          "bytes": 2097152,
          "sha256": "d7727a5b371cbacb296a00bbf63defe3ce54e089ea7f9c94eeb63bd3caa11324"
        },
        {
          "file": "pmrem-glossy.bin.gz.part-003.bin",
          "bytes": 1858201,
          "sha256": "3b27c93dc3de977bc02d403b5e2028d93f4250a3f135ee67500ceffa3bf619cc"
        }
      ]
    },
    "pmrem-diffuse": {
      "file": "pmrem-diffuse.bin.gz",
      "encoding": "rgba-u16-left-delta-byteplanes-v1",
      "byteLength": 25165824,
      "transportBytes": 25165824,
      "transportSHA256": "e11d3afee79872f1c3391f959dda37492749f1bdae717b3f8625f4009e946d22",
      "packedByteLength": 8080355,
      "sha256": "7f5fdb55c5c0505280c20a31036f3f74170aaa17267e3250ae63c06c6fbadb87",
      "packedSHA256": "f8d3e9faaea74b472c27ba046a1c3f7c3292079fe13a2bec978d274d87e42dfa",
      "texture": {
        "width": 1536,
        "height": 2048,
        "type": 1016,
        "format": 1023,
        "mapping": 306,
        "minFilter": 1006,
        "magFilter": 1006,
        "wrapS": 1001,
        "wrapT": 1001,
        "colorSpace": "srgb-linear",
        "flipY": false,
        "sha256": "7f5fdb55c5c0505280c20a31036f3f74170aaa17267e3250ae63c06c6fbadb87",
        "bytes": 25165824
      },
      "chunks": [
        {
          "file": "pmrem-diffuse.bin.gz.part-000.bin",
          "bytes": 2097152,
          "sha256": "4d2a4712d68bd890351e011f407848c6e803fbaa556d96c41b586d0b21b3684b"
        },
        {
          "file": "pmrem-diffuse.bin.gz.part-001.bin",
          "bytes": 2097152,
          "sha256": "b4ebfeea7ad4f7e9cbd4b587c811d7cb0234b22b1dce917c8ff4b97747b28de7"
        },
        {
          "file": "pmrem-diffuse.bin.gz.part-002.bin",
          "bytes": 2097152,
          "sha256": "46d7a37955fbee9098c44612968c7b53b35481d8be13b548f0e694c235c0a2a4"
        },
        {
          "file": "pmrem-diffuse.bin.gz.part-003.bin",
          "bytes": 1788899,
          "sha256": "7290e7c14accd365f37cbdb3d3cf53770084ba1c707cd1d0ee2d42f48d12e08a"
        }
      ]
    }
  },
  "sourceCommitKind": "Implementation commit; publication adds release metadata only",
  "viewerSourceCommit": "ccf7ed018f84d1a82f8e39576a1c7898878122ab",
  "viewerVersion": "lovely-wall-three-metals-v2-owner-mount-1.1832862956515768",
  "packaging": "Lossless2MiB transfer chunks; original packed and decoded digests unchanged",
  "optimisation": "Exclude nine zero-intensity legacy wall-shadow lights only during product rendering; restore scene state after each frame. Exact prepared shadow unchanged.",
  "reportingFix": "Persist the exact canonical upload payload, random identity and receipt across retries and reload; migrate older completed results without a scene restart"
};